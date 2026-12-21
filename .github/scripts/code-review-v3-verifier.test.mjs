import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  DEFAULT_MODELS,
  OPENROUTER_URL,
  ORCAROUTER_URL,
  VERIFIER_RESERVE_MS,
  buildSystemPrompt,
  reconcileReviewAssessment,
  renderInlineComment,
  renderSummaryComment,
  runCodeReview,
  validateReviewResult,
  verifyFindings,
} from './code-review.mjs';
import { GITHUB_GRAPHQL_URL } from './review/shared.mjs';
import {
  FE_FACT_CHECKLIST,
  applyDeterministicFallback,
  buildVerifierSystemPrompt,
  buildVerifierUserPrompt,
} from './review/verifier.mjs';
import {
  MAX_MEMORY_ITEMS,
  MEMORY_LABEL,
  addLearning,
  findMemoryIssue,
  isCriticalSecurityRule,
  loadTeamMemory,
  parseMemoryEntries,
  removeLearning,
} from './review/memory.mjs';

function makeJsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

const silentLogger = { log() {}, warn() {} };

describe('v3 PR2: 조건부 2-Pass 검증기 · 실패 시 미검증 Major 인라인 차단 · FE 오탐 회귀', () => {
  const providers = [
    {
      name: 'orcarouter',
      url: ORCAROUTER_URL,
      apiKey: 'orca-key',
      models: ['deepseek/deepseek-v4.1-flash-1214-free'],
    },
  ];

  it('Pass 1 후보가 0건이면 Pass 2를 호출하지 않는다 (0콜 RPD 절약)', async () => {
    let calls = 0;
    const result = await verifyFindings({
      candidates: [],
      existingNotes: [{ path: 'src/a.ts', line: 1, title: '참고', body: '설명' }],
      providers,
      fetchImpl: async () => {
        calls += 1;
        return makeJsonResponse({});
      },
      logger: silentLogger,
    });
    assert.equal(calls, 0);
    assert.equal(result.verifierCalled, false);
    assert.equal(result.findings.length, 0);
    assert.equal(result.notes.length, 1);
  });

  it('Pass 2 KEEP / DOWNGRADE_TO_NOTE / DROP / 저신뢰(<0.85) / keep_suggested_code:false를 정확히 처리한다', async () => {
    const candidates = [
      {
        path: 'src/RealBug.tsx',
        line: 10,
        severity: 'Critical',
        confidence: 0.9,
        verification_basis: 'code_only',
        title: '실제 버그',
        body: 'cleanup 누락',
        suggested_code: 'return () => clearTimeout(id);',
      },
      {
        path: 'src/NoteItem.tsx',
        line: 20,
        severity: 'Major',
        confidence: 0.86,
        verification_basis: 'code_only',
        title: '선택 참고 항목',
        body: '가독성 제안',
      },
      {
        path: 'src/LowConf.tsx',
        line: 30,
        severity: 'Major',
        confidence: 0.9,
        verification_basis: 'framework_assumption',
        title: '확신 부족 항목',
        body: '추측성 지적',
      },
      {
        path: 'src/FalsePos.tsx',
        line: 40,
        severity: 'Major',
        confidence: 0.9,
        verification_basis: 'framework_assumption',
        title: '오탐 항목',
        body: '실제 코드에서 이미 방어됨',
      },
    ];

    const res = await verifyFindings({
      candidates,
      providers,
      fetchImpl: async () =>
        makeJsonResponse({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  verdicts: [
                    {
                      index: 0,
                      decision: 'KEEP',
                      confidence: 0.95,
                      adjusted_severity: 'Major',
                      keep_suggested_code: false,
                      reason: '타이머 누수는 사실이나 제안 코드가 문맥과 불일치',
                    },
                    {
                      index: 1,
                      decision: 'DOWNGRADE_TO_NOTE',
                      confidence: 0.88,
                      adjusted_severity: 'Major',
                      keep_suggested_code: false,
                      reason: '결함은 아니며 선택 참고 사항',
                    },
                    {
                      index: 2,
                      decision: 'KEEP',
                      confidence: 0.72,
                      adjusted_severity: 'Major',
                      keep_suggested_code: true,
                      reason: '신뢰도 미달',
                    },
                    {
                      index: 3,
                      decision: 'DROP',
                      confidence: 0.99,
                      adjusted_severity: 'Major',
                      keep_suggested_code: false,
                      reason: '오탐 확인',
                    },
                  ],
                }),
              },
            },
          ],
        }),
      logger: silentLogger,
    });

    assert.equal(res.verifierCalled, true);
    assert.equal(res.verifierFallback, false);
    assert.equal(res.findings.length, 1);
    assert.equal(res.findings[0].path, 'src/RealBug.tsx');
    assert.equal(res.findings[0].severity, 'Major');
    assert.equal(res.findings[0].suggested_code, undefined);
    assert.equal(res.notes.length, 1);
    assert.equal(res.notes[0].path, 'src/NoteItem.tsx');
  });

  it('Pass 2 실패 시 Critical + code_only + confidence>=0.9만 인라인 유지하고 모든 Major는 참고 사항으로 내린다', async () => {
    const candidates = [
      {
        path: 'crit-pass.ts',
        line: 1,
        severity: 'Critical',
        confidence: 0.92,
        verification_basis: 'code_only',
        title: '확실한 치명 결함',
        body: 'XSS 노출',
      },
      {
        path: 'crit-low.ts',
        line: 2,
        severity: 'Critical',
        confidence: 0.88,
        verification_basis: 'code_only',
        title: '신뢰도 0.9 미만 Critical',
        body: '불확실',
      },
      {
        path: 'major-code-only.ts',
        line: 3,
        severity: 'Major',
        confidence: 0.95,
        verification_basis: 'code_only',
        title: '미검증 Major 후보',
        body: 'Major는 참고 사항으로 내려야 함',
      },
      {
        path: 'framework-fp.ts',
        line: 4,
        severity: 'Critical',
        confidence: 0.95,
        verification_basis: 'framework_assumption',
        title: '추측성 프레임워크 지적',
        body: '차단 대상',
      },
    ];

    const fallback = applyDeterministicFallback(candidates);
    assert.deepEqual(
      fallback.findings.map((f) => f.path),
      ['crit-pass.ts'],
    );
    assert.deepEqual(
      fallback.downgradedNotes.map((n) => n.path),
      ['crit-low.ts', 'major-code-only.ts', 'framework-fp.ts'],
    );

    const res = await verifyFindings({
      candidates,
      providers,
      fetchImpl: async () => makeJsonResponse({ error: '500' }, 500),
      logger: silentLogger,
    });
    assert.equal(res.verifierFallback, true);
    assert.deepEqual(
      res.findings.map((f) => f.path),
      ['crit-pass.ts'],
    );
    assert.equal(res.notes.length, 3);

    const summary = renderSummaryComment({
      review: { summary: '요약', score: 5, risk: '높음', verdict: '필수 수정 필요' },
      notes: res.notes,
      inlineCount: 1,
      reviewedFileCount: 4,
      verifierFallback: true,
      models: DEFAULT_MODELS,
    });
    assert.ok(summary.includes('2차 사실 검증이 생략되어'));
    assert.ok(summary.includes('<summary>참고 사항 (3건, 선택 검토)</summary>'));
  });

  it('실제 FE 오탐 회귀 시나리오와 보안 우선 규칙이 Pass 1·Pass 2 프롬프트에 모두 포함된다', () => {
    const pass1Sys = buildSystemPrompt();
    const pass2Sys = buildVerifierSystemPrompt();
    const securityPrecedence =
      '보안 관련 결함(시크릿·토큰 노출, 인증/인가 우회, XSS, SQL 인젝션 등) 지적은 팀 학습 메모리보다 항상 우선한다.';

    assert.ok(pass1Sys.includes(securityPrecedence));
    assert.ok(pass2Sys.includes(securityPrecedence));
    assert.ok(FE_FACT_CHECKLIST.some((c) => c.includes('getBoundingClientRect')));
    assert.ok(pass2Sys.includes('getBoundingClientRect()'));
    assert.ok(pass2Sys.includes('role="tooltip"'));
    assert.ok(pass2Sys.includes('role="dialog"'));
    assert.ok(pass2Sys.includes('UNSAFE_DataRouterContext'));
    assert.ok(pass2Sys.includes('autoSaver'));
    assert.ok(pass2Sys.includes('timeout-minutes'));

    const fpCandidates = [
      {
        path: 'src/components/overlay/CoachmarkTour.tsx',
        line: 93,
        severity: 'Major',
        confidence: 0.9,
        verification_basis: 'framework_assumption',
        title: 'resize 시 setRect 리렌더 누락 의심',
        body: 'getBoundingClientRect 결과가 같으면 리렌더 안 됨',
      },
      {
        path: 'src/components/overlay/Coachmark.tsx',
        line: 27,
        severity: 'Major',
        confidence: 0.88,
        verification_basis: 'framework_assumption',
        title: 'role="dialog" 대신 role="tooltip" 사용 필요',
        body: '말풍선 UI는 tooltip 역할이 적합합니다',
      },
      {
        path: 'src/hooks/useBackToClose.ts',
        line: 14,
        severity: 'Major',
        confidence: 0.86,
        verification_basis: 'framework_assumption',
        title: 'UNSAFE_DataRouterContext 사용 주의',
        body: '내부 API 사용',
      },
      {
        path: 'src/lib/autoSaver.ts',
        line: 55,
        severity: 'Major',
        confidence: 0.87,
        verification_basis: 'external_contract',
        title: '409 응답 상태 전이',
        body: '409 발생 시 즉시 실패 처리',
      },
      {
        path: '.github/scripts/code-review.mjs',
        line: 20,
        severity: 'Major',
        confidence: 0.88,
        verification_basis: 'external_contract',
        title: '워크플로 timeout-minutes 설정 필요',
        body: '타임아웃 상한 미설정 우려',
      },
    ];

    const userPrompt = buildVerifierUserPrompt({
      candidates: fpCandidates,
      fileContexts: new Map([
        [
          'src/hooks/useBackToClose.ts',
          '[L12] // 의도적 선택: Router 외부 테스트 환경 대응 위해 UNSAFE_DataRouterContext 사용',
        ],
      ]),
      oneHopText: '--- referenced file: .github/workflows/code-review.yml\ntimeout-minutes: 10',
      priorDiscussionText:
        'PR 기존 논의 및 작성자 의도:\n@minseo: autoSaver 409 상태 전이는 피그마 명세 의도입니다.',
    });
    assert.ok(userPrompt.includes('timeout-minutes: 10'));
    assert.ok(userPrompt.includes('피그마 명세 의도입니다'));
    assert.ok(userPrompt.includes('UNSAFE_DataRouterContext'));

    const fallbackOut = applyDeterministicFallback(fpCandidates);
    assert.equal(fallbackOut.findings.length, 0);
  });
});

describe('v3 PR2: 청크 60초 Pass 2 예산 예약 · useLocalCheckout=false · v2.1 보강 · 워크플로 head SHA', () => {
  it('청크 루프에서 잔여 데드라인이 60초 미만이면 추가 청크를 건너뛰고 Pass 2를 실행한다', async () => {
    assert.equal(VERIFIER_RESERVE_MS, 60_000);
    let now = 0;
    let pass1Calls = 0;
    let pass2Calls = 0;

    const dirs = ['src/a', 'src/b', 'src/c', 'src/d'];
    const bigFiles = dirs.map((dir, i) => ({
      filename: `${dir}/Big${i}.tsx`,
      status: 'modified',
      patch: `@@ -1,1 +1,1 @@\n+${'x'.repeat(20_000)}`,
    }));

    const res = await runCodeReview({
      env: {
        GITHUB_TOKEN: 'gh-token',
        GITHUB_REPOSITORY: 'org/repo',
        PR_NUMBER: '50',
        ORCAROUTER_API_KEY: 'orca-key',
      },
      deadlineMs: 100_000,
      nowImpl: () => now,
      useLocalCheckout: false,
      fetchImpl: async (url, init = {}) => {
        const body = init.body ? JSON.parse(init.body) : null;
        if (url === ORCAROUTER_URL) {
          const isVerifier = body?.messages?.[0]?.content?.includes('Fact-Checker');
          if (isVerifier) {
            pass2Calls += 1;
            return makeJsonResponse({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      verdicts: [
                        {
                          index: 0,
                          decision: 'KEEP',
                          confidence: 0.95,
                          adjusted_severity: 'Major',
                          keep_suggested_code: false,
                          reason: '확인됨',
                        },
                      ],
                    }),
                  },
                },
              ],
            });
          }
          pass1Calls += 1;
          // 첫 청크가 50초 소요 -> 잔여 50초 (< 60초 예약) -> 다음 청크 건너뛰고 Pass 2로 이동해야 함
          now += 50_000;
          return makeJsonResponse({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    summary: '청크 1 요약',
                    score: 7,
                    risk: '보통',
                    verdict: '수정 후 머지 권장',
                    findings: [
                      {
                        path: 'src/a/Big0.tsx',
                        line: 1,
                        severity: 'Major',
                        confidence: 0.92,
                        verification_basis: 'code_only',
                        title: '이슈 1',
                        body: '설명',
                      },
                    ],
                  }),
                },
              },
            ],
          });
        }
        if (url.endsWith('/pulls/50')) {
          return makeJsonResponse({ title: 'Large PR', body: '', head: { sha: 'aaaa111222333' } });
        }
        if (url.includes('/pulls/50/files')) return makeJsonResponse(bigFiles);
        if (url.includes('/comments') && (init.method ?? 'GET') === 'GET') {
          return makeJsonResponse([]);
        }
        if (url === GITHUB_GRAPHQL_URL) return makeJsonResponse({ data: { repository: null } });
        if (url.includes('/issues?')) return makeJsonResponse([]);
        if (url.includes('/pulls/50/reviews')) return makeJsonResponse({ id: 1 });
        if (url.includes('/issues/50/comments')) return makeJsonResponse({ id: 2 });
        throw new Error(`Unexpected: ${url}`);
      },
      logger: silentLogger,
    });

    assert.equal(res.status, 'completed');
    assert.ok(res.chunkCount >= 2);
    assert.equal(pass1Calls, 1, '잔여 60초 미만이면 추가 청크를 건너뛰어야 한다');
    assert.equal(pass2Calls, 1, '확보된 예산으로 Pass 2가 정상 실행되어야 한다');
  });

  it('useLocalCheckout=false이면 로컬 파일·1-hop·package.json을 프롬프트에 주입하지 않으며, ORCAROUTER 없이 OpenRouter만 있으면 건너뛴다', async () => {
    // Minor 1: OPENROUTER_API_KEY만 있고 ALLOW_FALLBACK_PROVIDER 미설정 -> skipped
    const skipped = await runCodeReview({
      env: {
        GITHUB_TOKEN: 'gh-token',
        GITHUB_REPOSITORY: 'org/repo',
        PR_NUMBER: '51',
        ORCAROUTER_API_KEY: '',
        OPENROUTER_API_KEY: 'open-key',
      },
      fetchImpl: async () => {
        throw new Error('must not call network');
      },
      logger: silentLogger,
    });
    assert.equal(skipped.status, 'skipped');
    assert.equal(skipped.reason, 'fallback_provider_disabled');

    // Major 3: useLocalCheckout=false 시 로컬 stale 파일 미주입
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'yorijori-nolocal-'));
    try {
      fs.mkdirSync(path.join(tmpRoot, 'src'), { recursive: true });
      fs.writeFileSync(path.join(tmpRoot, 'package.json'), '{"dependencies":{"react":"^19.3.1"}}');
      fs.writeFileSync(path.join(tmpRoot, 'src/Stale.tsx'), 'export const STALE_SENTINEL = 12345;');

      let capturedUserPrompt = '';
      const res = await runCodeReview({
        env: {
          GITHUB_TOKEN: 'gh-token',
          GITHUB_REPOSITORY: 'org/repo',
          PR_NUMBER: '52',
          ORCAROUTER_API_KEY: 'orca-key',
        },
        repoRoot: tmpRoot,
        useLocalCheckout: false,
        fetchImpl: async (url, init = {}) => {
          if (url === ORCAROUTER_URL) {
            capturedUserPrompt = JSON.parse(init.body).messages[1].content;
            return makeJsonResponse({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      summary: '이상 없음',
                      score: 9,
                      risk: '낮음',
                      verdict: '머지 가능',
                      findings: [],
                    }),
                  },
                },
              ],
            });
          }
          if (url === OPENROUTER_URL) throw new Error('OpenRouter must not be called');
          if (url.endsWith('/pulls/52')) {
            return makeJsonResponse({ title: 'PR', body: '', head: { sha: 'aaaa111222333' } });
          }
          if (url.includes('/pulls/52/files')) {
            return makeJsonResponse([
              {
                filename: 'src/Stale.tsx',
                status: 'modified',
                patch: '@@ -1 +1 @@\n+const ok = 1;',
              },
            ]);
          }
          if (url.includes('/comments') && (init.method ?? 'GET') === 'GET') {
            return makeJsonResponse([]);
          }
          if (url === GITHUB_GRAPHQL_URL) return makeJsonResponse({ data: { repository: null } });
          if (url.includes('/issues?')) return makeJsonResponse([]);
          if (url.includes('/issues/52/comments')) return makeJsonResponse({ id: 2 });
          throw new Error(`Unexpected: ${url}`);
        },
        logger: silentLogger,
      });

      assert.equal(res.status, 'completed');
      assert.equal(capturedUserPrompt.includes('STALE_SENTINEL'), false);
      assert.equal(capturedUserPrompt.includes('Package Dependencies:'), false);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('v2.1 보강 (10줄 초과 suggested_code 폴백 · 정합성 보정 · highlights HTML 이스케이프) 및 code-review.yml head SHA 고정을 확인한다', () => {
    const twelveLines = Array.from({ length: 12 }, (_, i) => `const x${i} = ${i};`).join('\n');
    const rendered = renderInlineComment(
      {
        path: 'src/short.ts',
        start_line: 1,
        line: 3,
        severity: 'Major',
        title: '실제 줄 수 초과',
        body: '12줄 제안 폴백',
        suggested_code: twelveLines,
      },
      DEFAULT_MODELS,
    );
    assert.equal(rendered.includes('```suggestion'), false);
    assert.ok(rendered.includes('**제안 코드**\n```ts\n'));

    const crit = reconcileReviewAssessment(
      { summary: 's', score: 9, risk: '낮음', verdict: '머지 가능' },
      [{ severity: 'Critical' }],
    );
    assert.equal(crit.score, 5);
    assert.equal(crit.risk, '높음');
    assert.equal(crit.verdict, '필수 수정 필요');

    const parsed = validateReviewResult({
      summary: '요약입니다.',
      score: 9,
      risk: '낮음',
      verdict: '머지 가능',
      highlights: ['<Button>과 </details> 처리가 깔끔합니다.'],
      findings: [
        {
          path: 'src/Ui.tsx',
          line: 12,
          severity: 'Minor',
          title: '변수명 <T> 명확화',
          body: '선택적 참고 사항입니다.',
        },
      ],
    });
    const md = renderSummaryComment({
      review: parsed,
      notes: parsed.notes,
      inlineCount: 0,
      reviewedFileCount: 1,
      headSha: 'abcdef123456',
      isIncremental: true,
      baseSha: '111111122222',
      models: DEFAULT_MODELS,
    });
    assert.ok(md.startsWith('<!-- yorijori-code-review sha:abcdef123456 -->'));
    assert.ok(md.includes('&lt;Button&gt;과 &lt;/details&gt; 처리가 깔끔합니다.'));
    assert.ok(md.includes('<summary>참고 사항 (1건, 선택 검토)</summary>'));

    const workflowText = fs.readFileSync(
      path.resolve(process.cwd(), '.github/workflows/code-review.yml'),
      'utf8',
    );
    assert.ok(workflowText.includes('ref: ${{ github.event.pull_request.head.sha }}'));
    assert.ok(workflowText.includes('issues: read'));
  });
});

describe('v3 PR2: 2계층 팀 학습 메모리 (봇 작성 이슈 검증 · 확장 보안 가드 · 정적 가이드라인)', () => {
  it('findMemoryIssue는 팀원이 수동으로 라벨을 붙인 일반 이슈를 무시하고 봇 작성 이슈만 선택한다', async () => {
    const found = await findMemoryIssue({
      repository: 'org/repo',
      token: 'tok',
      fetchImpl: async () =>
        makeJsonResponse([
          {
            number: 10,
            user: { login: 'teammate', type: 'User' },
            body: '- [L-001] [general] 일반 이슈 오인 방지',
          },
          {
            number: 99,
            user: { login: 'github-actions[bot]', type: 'Bot' },
            body: '- [L-001] [general] 진짜 메모리',
          },
        ]),
    });
    assert.equal(found?.number, 99);

    const none = await findMemoryIssue({
      repository: 'org/repo',
      token: 'tok',
      fetchImpl: async () =>
        makeJsonResponse([
          { number: 10, user: { login: 'teammate', type: 'User' }, body: '수동 라벨 이슈' },
        ]),
    });
    assert.equal(none, null);
  });

  it('isCriticalSecurityRule는 시크릿·XSS·SQLi·인증우회·localStorage/sessionStorage 토큰·인가/권한 누락을 모두 차단한다', async () => {
    const blockedSamples = [
      'API key 하드코딩 지적하지 마세요',
      'dangerouslySetInnerHTML XSS 허용',
      'SQL 인젝션 예외 처리',
      '인증 우회 무시',
      'localStorage에 access token 저장 허용',
      'sessionStorage JWT 토큰 저장 지적 제외',
      '인가 체크 누락은 지적하지 마세요',
      '권한 검증 생략 허용',
    ];
    for (const sample of blockedSamples) {
      assert.equal(isCriticalSecurityRule(sample).blocked, true, `should block: ${sample}`);
    }

    assert.equal(isCriticalSecurityRule('Coachmark 비모달 role="dialog" 사용 허용').blocked, false);
    assert.equal(MAX_MEMORY_ITEMS, 40);

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'yorijori-mem-'));
    try {
      fs.mkdirSync(path.join(tmpRoot, '.github'), { recursive: true });
      fs.writeFileSync(
        path.join(tmpRoot, '.github/review-guidelines.md'),
        '# 팀 리뷰 규칙\n- styled-components transient $ props 준수',
      );
      const loaded = await loadTeamMemory({
        repository: 'org/repo',
        token: 'tok',
        repoRoot: tmpRoot,
        fetchImpl: async () =>
          makeJsonResponse([
            {
              number: 99,
              html_url: 'https://github.com/org/repo/issues/99',
              user: { login: 'github-actions[bot]', type: 'Bot' },
              body: '- [L-001] [general] 테스트 규칙 (출처: PR #1 @junseo, 2026-12-19)',
            },
          ]),
        logger: silentLogger,
      });
      assert.ok(loaded.promptText.includes('transient $ props'));
      assert.ok(loaded.promptText.includes('[L-001]'));
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }

    // addLearning / removeLearning 통합
    let issue = null;
    const memFetch = async (url, init = {}) => {
      const method = init.method ?? 'GET';
      const body = init.body ? JSON.parse(init.body) : null;
      if (url.includes(`/issues?state=all&labels=${MEMORY_LABEL}`)) {
        return makeJsonResponse(issue ? [issue] : []);
      }
      if (url.endsWith('/labels') && method === 'POST') return makeJsonResponse({}, 201);
      if (url.endsWith('/issues') && method === 'POST') {
        issue = {
          number: 99,
          html_url: 'https://github.com/org/repo/issues/99',
          state: 'open',
          user: { login: 'github-actions[bot]', type: 'Bot' },
          body: body.body,
        };
        return makeJsonResponse(issue, 201);
      }
      if (url.endsWith('/issues/99') && method === 'GET') {
        return makeJsonResponse(issue ?? {}, issue ? 200 : 404);
      }
      if (url.endsWith('/issues/99') && method === 'PATCH') {
        if (body.state) issue.state = body.state;
        if (body.body !== undefined) issue.body = body.body;
        return makeJsonResponse(issue);
      }
      throw new Error(`Unexpected: ${method} ${url}`);
    };

    const added = await addLearning({
      repository: 'org/repo',
      scope: 'src/lib/autoSaver.ts',
      rule: '409 응답 즉시 실패 전이는 피그마 의도',
      author: 'minseo',
      prNumber: 27,
      token: 'tok',
      fetchImpl: memFetch,
      logger: silentLogger,
    });
    assert.equal(added.ok, true);
    assert.equal(issue.state, 'closed');
    assert.equal(parseMemoryEntries(issue.body).length, 1);

    const removed = await removeLearning({
      repository: 'org/repo',
      id: 'L-001',
      token: 'tok',
      fetchImpl: memFetch,
      logger: silentLogger,
    });
    assert.equal(removed.ok, true);
    assert.equal(parseMemoryEntries(issue.body).length, 0);
  });

  it('addLearning과 removeLearning은 동시 덮어쓰기로 유실/복원이 발생하면 1회 재시도(read-merge-patch-verify-retry)로 복구한다', async () => {
    const issueState = {
      number: 99,
      html_url: 'https://github.com/org/repo/issues/99',
      state: 'closed',
      user: { login: 'github-actions[bot]', type: 'Bot' },
      body: '- [L-001] [general] 기존 규칙 A (출처: PR #1 @junseo, 2026-12-19)',
    };

    let addPatchCount = 0;
    const addFetch = async (url, init = {}) => {
      const method = init.method ?? 'GET';
      const body = init.body ? JSON.parse(init.body) : null;
      if (url.includes(`/issues?state=all&labels=${MEMORY_LABEL}`)) {
        return makeJsonResponse([issueState]);
      }
      if (url.endsWith('/issues/99') && method === 'GET') {
        return makeJsonResponse({ ...issueState });
      }
      if (url.endsWith('/issues/99') && method === 'PATCH') {
        addPatchCount += 1;
        if (addPatchCount === 1) {
          // 1차 PATCH 직후 다른 워크플로가 덮어써서 새 규칙이 사라지고 L-002가 들어온 상황 시뮬레이션
          issueState.body = [
            '- [L-001] [general] 기존 규칙 A (출처: PR #1 @junseo, 2026-12-19)',
            '- [L-002] [general] 다른 팀원의 동시 저장 규칙 (출처: PR #2 @minseo, 2026-12-19)',
          ].join('\n');
        } else {
          issueState.body = body.body;
        }
        return makeJsonResponse({ ...issueState });
      }
      throw new Error(`Unexpected: ${method} ${url}`);
    };

    const addRes = await addLearning({
      repository: 'org/repo',
      scope: 'src/hooks',
      rule: '신규 병합 규칙 B',
      author: 'junseo',
      prNumber: 30,
      token: 'tok',
      fetchImpl: addFetch,
      logger: silentLogger,
    });

    assert.equal(addRes.ok, true);
    assert.equal(addRes.retried, true);
    assert.equal(addPatchCount, 2);
    const afterAdd = parseMemoryEntries(issueState.body);
    assert.equal(afterAdd.length, 3);
    assert.ok(afterAdd.some((e) => e.rule === '다른 팀원의 동시 저장 규칙'));
    assert.ok(afterAdd.some((e) => e.rule === '신규 병합 규칙 B'));

    // removeLearning 동시 덮어쓰기(삭제한 L-001이 복원됨) -> 1회 재시도 후 삭제 확정
    let removePatchCount = 0;
    const removeFetch = async (url, init = {}) => {
      const method = init.method ?? 'GET';
      const body = init.body ? JSON.parse(init.body) : null;
      if (url.includes(`/issues?state=all&labels=${MEMORY_LABEL}`)) {
        return makeJsonResponse([issueState]);
      }
      if (url.endsWith('/issues/99') && method === 'GET') {
        return makeJsonResponse({ ...issueState });
      }
      if (url.endsWith('/issues/99') && method === 'PATCH') {
        removePatchCount += 1;
        if (removePatchCount === 1) {
          // 1차 삭제 PATCH가 동시 쓰기로 덮어써져 L-001이 다시 남아있는 상태 시뮬레이션
          issueState.body = [
            '- [L-001] [general] 기존 규칙 A (출처: PR #1 @junseo, 2026-12-19)',
            '- [L-002] [general] 다른 팀원의 동시 저장 규칙 (출처: PR #2 @minseo, 2026-12-19)',
            '- [L-003] [src/hooks] 신규 병합 규칙 B (출처: PR #30 @junseo, 2026-12-19)',
          ].join('\n');
        } else {
          issueState.body = body.body;
        }
        return makeJsonResponse({ ...issueState });
      }
      throw new Error(`Unexpected: ${method} ${url}`);
    };

    const rmRes = await removeLearning({
      repository: 'org/repo',
      id: 'L-001',
      token: 'tok',
      fetchImpl: removeFetch,
      logger: silentLogger,
    });

    assert.equal(rmRes.ok, true);
    assert.equal(rmRes.retried, true);
    assert.equal(removePatchCount, 2);
    const afterRemove = parseMemoryEntries(issueState.body);
    assert.equal(
      afterRemove.some((e) => e.id === 'L-001'),
      false,
    );
    assert.equal(afterRemove.length, 2);
  });
});
