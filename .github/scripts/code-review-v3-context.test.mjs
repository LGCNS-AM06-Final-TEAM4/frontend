import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  DEFAULT_ORCAROUTER_MODELS,
  GITHUB_GRAPHQL_URL,
  ORCAROUTER_URL,
  REVIEW_MARKER,
  callLlmJson,
  createDeadline,
  formatReviewMarker,
  hasReviewMarker,
  isFreeModelId,
  parseReviewMarkerSha,
  resolveProviders,
} from './review/shared.mjs';
import {
  buildDiffContext,
  buildThreadsFromRestComments,
  chunkFilesForReview,
  collectLocalFileContext,
  fetchIncrementalFiles,
  fetchLinkedIssues,
  fetchReviewThreads,
  formatPriorDiscussionContext,
  parseLinkedIssueNumbers,
} from './review/context.mjs';

function makeJsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

const silentLogger = { log() {}, warn() {} };

describe('v3 PR1: 무료 모델 가드 · ALLOW_FALLBACK_PROVIDER 엄격 차단 · 전역 데드라인', () => {
  it('isFreeModelId는 중복 슬래시·유료 모델·잘못된 접두사를 모두 차단한다', () => {
    assert.equal(isFreeModelId('deepseek/deepseek-v4.1-flash-1214-free'), true);
    assert.equal(isFreeModelId('hf/org/model:free'), true);
    assert.equal(isFreeModelId('org//model:free'), false);
    assert.equal(isFreeModelId('/model:free'), false);
    assert.equal(isFreeModelId('org/:free'), false);
    assert.equal(isFreeModelId('org/-free'), false);
    assert.equal(isFreeModelId('openai/gpt-5'), false);
  });

  it('resolveProviders는 ORCAROUTER_API_KEY 유무와 무관하게 ALLOW_FALLBACK_PROVIDER=true 없이는 OpenRouter를 활성화하지 않는다', () => {
    const bothNoFlag = resolveProviders(
      { ORCAROUTER_API_KEY: 'orca-key', OPENROUTER_API_KEY: 'open-key' },
      silentLogger,
    );
    assert.deepEqual(
      bothNoFlag.map((p) => p.name),
      ['orcarouter'],
    );

    const openOnlyNoFlag = resolveProviders(
      { ORCAROUTER_API_KEY: '', OPENROUTER_API_KEY: 'open-key' },
      silentLogger,
    );
    assert.deepEqual(openOnlyNoFlag, []);

    const openOnlyWithFlag = resolveProviders(
      {
        ORCAROUTER_API_KEY: '',
        OPENROUTER_API_KEY: 'open-key',
        ALLOW_FALLBACK_PROVIDER: 'true',
      },
      silentLogger,
    );
    assert.deepEqual(
      openOnlyWithFlag.map((p) => p.name),
      ['openrouter'],
    );

    const bothWithFlag = resolveProviders(
      {
        ORCAROUTER_API_KEY: 'orca-key',
        OPENROUTER_API_KEY: 'open-key',
        ALLOW_FALLBACK_PROVIDER: 'true',
      },
      silentLogger,
    );
    assert.deepEqual(
      bothWithFlag.map((p) => p.name),
      ['orcarouter', 'openrouter'],
    );
  });

  it('전역 실행 데드라인 소진 시 LLM 추가 호출을 즉시 중단한다', async () => {
    let now = 1_000;
    const deadline = createDeadline(5_000, () => now);
    assert.equal(deadline.capTimeout(180_000), 5_000);

    now = 7_000;
    assert.equal(deadline.isExpired(), true);
    assert.equal(deadline.capTimeout(180_000), 0);

    let called = 0;
    const res = await callLlmJson({
      providers: [
        {
          name: 'orcarouter',
          url: ORCAROUTER_URL,
          apiKey: 'orca-key',
          models: DEFAULT_ORCAROUTER_MODELS,
        },
      ],
      systemPrompt: 'sys',
      userPrompt: 'usr',
      deadline,
      fetchImpl: async () => {
        called += 1;
        return makeJsonResponse({});
      },
      logger: silentLogger,
    });
    assert.equal(res, null);
    assert.equal(called, 0);
  });
});

describe('v3 PR1: 로컬 체크아웃 컨텍스트 수집 (전체/윈도우, 1-hop, .github/workflows, package.json)', () => {
  it('변경 파일 전체·대용량 hunk 윈도우·1-hop 참조·워크플로·의존성 버전을 예산 내에서 수집한다', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'yorijori-ctx-'));
    try {
      fs.mkdirSync(path.join(tmpRoot, 'src/components'), { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, 'src/hooks'), { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, '.github/workflows'), { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, '.github/scripts'), { recursive: true });

      fs.writeFileSync(
        path.join(tmpRoot, 'package.json'),
        JSON.stringify({
          dependencies: {
            react: '^19.3.1',
            'react-router': '^7.18.8',
            '@tanstack/react-query': '^5.108.8',
            '@radix-ui/react-dialog': '^1.3.6',
            vaul: '^1.1.2',
          },
          devDependencies: {
            vite: '^6.4.6',
            typescript: '~5.9.3',
          },
        }),
      );

      fs.writeFileSync(
        path.join(tmpRoot, 'src/hooks/useCounter.ts'),
        'export function useCounter(init = 0) {\n  return { init };\n}\n',
      );
      fs.writeFileSync(
        path.join(tmpRoot, 'src/components/helper.ts'),
        'export const HELPER_TAG = "ok";\n',
      );
      fs.writeFileSync(
        path.join(tmpRoot, 'src/components/Counter.tsx'),
        [
          "import { useCounter } from '@/hooks/useCounter';",
          "import { HELPER_TAG } from './helper';",
          'export function Counter() {',
          '  const c = useCounter(1);',
          '  return <div>{c.init}-{HELPER_TAG}</div>;',
          '}',
        ].join('\n'),
      );

      const largeLines = [
        "import { HELPER_TAG } from './helper';",
        'export type BigConfig = { enabled: boolean };',
        ...Array.from({ length: 260 }, (_, i) => `const fillerLine${i} = "${'a'.repeat(45)}";`),
        'export function targetChangedFn() { return HELPER_TAG; }',
      ];
      fs.writeFileSync(path.join(tmpRoot, 'src/components/Large.tsx'), largeLines.join('\n'));

      fs.writeFileSync(
        path.join(tmpRoot, '.github/scripts/tool.mjs'),
        'export const run = () => true;\n',
      );
      fs.writeFileSync(
        path.join(tmpRoot, '.github/workflows/code-review.yml'),
        'jobs:\n  review:\n    timeout-minutes: 10\n',
      );

      const ctx = collectLocalFileContext(
        [
          {
            filename: 'src/components/Counter.tsx',
            status: 'modified',
            patch: '@@ -3,2 +3,2 @@\n-  const c = useCounter(0);\n+  const c = useCounter(1);',
          },
          {
            filename: 'src/components/Large.tsx',
            status: 'modified',
            patch:
              '@@ -262,1 +262,1 @@\n-old\n+export function targetChangedFn() { return HELPER_TAG; }',
          },
          {
            filename: '.github/scripts/tool.mjs',
            status: 'modified',
            patch: '@@ -1,1 +1,1 @@\n+export const run = () => true;',
          },
          {
            filename: '../../etc/passwd',
            status: 'modified',
            patch: '@@ -1,1 +1,1 @@\n+nope',
          },
        ],
        { repoRoot: tmpRoot },
      );

      assert.ok(ctx.fileContexts.has('src/components/Counter.tsx'));
      assert.ok(ctx.fileContexts.get('src/components/Counter.tsx').includes('[L1] import'));
      assert.ok(ctx.fileContexts.has('src/components/Large.tsx'));
      assert.ok(ctx.fileContexts.get('src/components/Large.tsx').includes('BigConfig'));
      assert.ok(ctx.fileContexts.get('src/components/Large.tsx').includes('targetChangedFn'));
      assert.ok(ctx.fileContexts.get('src/components/Large.tsx').length <= 10_500);
      assert.equal(ctx.fileContexts.has('../../etc/passwd'), false);

      assert.ok(ctx.oneHopText.includes('src/hooks/useCounter.ts'));
      assert.ok(ctx.oneHopText.includes('src/components/helper.ts'));
      assert.ok(ctx.oneHopText.includes('.github/workflows/code-review.yml'));
      assert.ok(ctx.oneHopText.includes('timeout-minutes: 10'));

      assert.ok(ctx.dependencySummary.includes('react@^19.3.1'));
      assert.ok(ctx.dependencySummary.includes('@radix-ui/react-dialog@^1.3.6'));
      assert.ok(ctx.dependencySummary.includes('vite@^6.4.6'));
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe('v3 PR1: GraphQL reviewThreads + REST 폴백 + 연결 이슈 파싱', () => {
  it('Closes/Fixes/Resolves 이슈 번호를 최대 3개까지 중복 없이 파싱하고 본문을 1,200자로 제한한다', async () => {
    const nums = parseLinkedIssueNumbers(
      'Closes #5, fixes #12, resolves #5, Closes #20, Fixes #30',
    );
    assert.deepEqual(nums, [5, 12, 20]);

    const issues = await fetchLinkedIssues({
      repository: 'org/repo',
      prBody: 'Closes #5\nResolves #6',
      token: 'tok',
      fetchImpl: async (url) => {
        if (url.endsWith('/issues/5')) {
          return makeJsonResponse({ number: 5, title: '오버레이 스펙', body: 'X'.repeat(1500) });
        }
        if (url.endsWith('/issues/6')) {
          return makeJsonResponse({ number: 6, title: 'PR', body: 'skip', pull_request: {} });
        }
        return makeJsonResponse({}, 404);
      },
      logger: silentLogger,
    });

    assert.equal(issues.length, 1);
    assert.equal(issues[0].number, 5);
    assert.ok(issues[0].body.length <= 1203);
  });

  it('GraphQL reviewThreads 성공 파싱 및 실패 시 REST in_reply_to_id 폴백이 동작한다', async () => {
    const gqlThreads = await fetchReviewThreads({
      repository: 'org/repo',
      prNumber: '27',
      token: 'tok',
      fetchImpl: async (url) => {
        assert.equal(url, GITHUB_GRAPHQL_URL);
        return makeJsonResponse({
          data: {
            repository: {
              pullRequest: {
                reviewThreads: {
                  nodes: [
                    {
                      isResolved: true,
                      path: 'src/lib/autoSaver.ts',
                      line: 42,
                      comments: {
                        nodes: [
                          {
                            databaseId: 1,
                            author: { login: 'github-actions' },
                            body: '**[Major] 409 처리**',
                          },
                          {
                            databaseId: 2,
                            author: { login: 'minseo' },
                            body: '피그마 명세 의도입니다.',
                          },
                        ],
                      },
                    },
                  ],
                },
              },
            },
          },
        });
      },
      logger: silentLogger,
    });

    assert.equal(gqlThreads.length, 1);
    assert.equal(gqlThreads[0].isResolved, true);
    assert.equal(gqlThreads[0].comments.length, 2);

    const restFallback = await fetchReviewThreads({
      repository: 'org/repo',
      prNumber: '27',
      token: 'tok',
      existingReviewComments: [
        {
          id: 10,
          path: 'src/a.ts',
          line: 5,
          user: { login: 'github-actions[bot]' },
          body: '루트 지적',
        },
        {
          id: 11,
          in_reply_to_id: 10,
          path: 'src/a.ts',
          line: 5,
          user: { login: 'minseo' },
          body: '의도된 동작',
        },
      ],
      fetchImpl: async () => makeJsonResponse({ message: 'error' }, 500),
      logger: silentLogger,
    });

    assert.equal(restFallback.length, 1);
    assert.equal(restFallback[0].comments.length, 2);
    assert.equal(restFallback[0].comments[1].author, 'minseo');

    const built = buildThreadsFromRestComments([
      { id: 1, path: 'src/x.ts', original_line: 9, user: { login: 'bot' }, body: 'root' },
      {
        id: 2,
        in_reply_to_id: 1,
        path: 'src/x.ts',
        original_line: 9,
        user: { login: 'dev' },
        body: 'reply',
      },
    ]);
    assert.equal(built[0].line, 9);

    const formatted = formatPriorDiscussionContext({
      linkedIssues: [{ number: 5, title: '이슈 제목', body: '내용' }],
      reviewThreads: gqlThreads,
      issueComments: [
        { user: { login: 'github-actions[bot]' }, body: `${REVIEW_MARKER}\n봇 요약은 제외` },
        { user: { login: 'junseo' }, body: '팀원 일반 코멘트는 포함' },
      ],
    });
    assert.ok(formatted.includes('PR 기존 논의 및 작성자 의도'));
    assert.ok(formatted.includes('#5 이슈 제목'));
    assert.ok(formatted.includes('피그마 명세 의도입니다.'));
    assert.ok(formatted.includes('팀원 일반 코멘트는 포함'));
    assert.equal(formatted.includes('봇 요약은 제외'), false);
  });
});

describe('v3 PR1: 증분 리뷰 안전 가드 (diverged/병합 커밋 폴백, PR 교집합) · 청킹 · 빈 Diff 가드', () => {
  it('SHA 마커를 생성·파싱하며 기존 v2 마커와 하위 호환한다', () => {
    const marker = formatReviewMarker('a1b2c3d4e5f6');
    assert.equal(marker, '<!-- yorijori-code-review sha:a1b2c3d4e5f6 -->');
    assert.equal(hasReviewMarker(marker), true);
    assert.equal(parseReviewMarkerSha(marker), 'a1b2c3d4e5f6');
    assert.equal(hasReviewMarker(REVIEW_MARKER), true);
    assert.equal(parseReviewMarkerSha(REVIEW_MARKER), null);
  });

  it('Compare 응답이 diverged이거나 병합 커밋이 포함되면 전체 PR diff로 폴백하고, 정상 증분은 PR 파일과 교집합으로 필터링한다', async () => {
    const prFiles = [
      {
        filename: 'src/in-pr.ts',
        status: 'modified',
        patch: '@@ -1,2 +1,2 @@\n const a = 1;\n+const b = 2;',
      },
      {
        filename: 'src/other-pr-file.ts',
        status: 'modified',
        patch: '@@ -1,1 +1,1 @@\n+export const x = 1;',
      },
    ];

    // 1) 정상 증분: PR에 없는 파일(src/outside-pr.ts)은 교집합 필터링으로 제외된다
    const okRes = await fetchIncrementalFiles({
      repository: 'org/repo',
      lastReviewedSha: 'aaaa111',
      headSha: 'bbbb222',
      prFiles,
      token: 'tok',
      fetchImpl: async (url) => {
        assert.ok(url.includes('/compare/aaaa111...bbbb222'));
        return makeJsonResponse({
          status: 'ahead',
          commits: [{ sha: 'bbbb222', parents: [{ sha: 'aaaa111' }] }],
          files: [
            {
              filename: 'src/in-pr.ts',
              status: 'modified',
              patch: '@@ -1,2 +1,2 @@\n const a = 1;\n+const b = 2;',
            },
            {
              filename: 'src/outside-pr.ts',
              status: 'modified',
              patch: '@@ -1,1 +1,1 @@\n+const leak = true;',
            },
          ],
        });
      },
      logger: silentLogger,
    });
    assert.equal(okRes.isIncremental, true);
    assert.deepEqual(
      okRes.files.map((f) => f.filename),
      ['src/in-pr.ts'],
    );

    // 2) diverged 또는 behind -> 전체 PR diff 폴백
    for (const badStatus of ['diverged', 'behind']) {
      const badRes = await fetchIncrementalFiles({
        repository: 'org/repo',
        lastReviewedSha: 'aaaa111',
        headSha: 'bbbb222',
        prFiles,
        token: 'tok',
        fetchImpl: async () =>
          makeJsonResponse({
            status: badStatus,
            commits: [],
            files: [{ filename: 'src/in-pr.ts', status: 'modified', patch: '@@ -1 +1 @@\n+x' }],
          }),
        logger: silentLogger,
      });
      assert.equal(badRes.isIncremental, false, `${badStatus} must fallback to full diff`);
      assert.deepEqual(badRes.files, prFiles);
    }

    // 3) 병합 커밋 포함(parents.length > 1) -> 전체 PR diff 폴백
    const mergeRes = await fetchIncrementalFiles({
      repository: 'org/repo',
      lastReviewedSha: 'aaaa111',
      headSha: 'bbbb222',
      prFiles,
      token: 'tok',
      fetchImpl: async () =>
        makeJsonResponse({
          status: 'ahead',
          commits: [{ sha: 'cccc333', parents: [{ sha: 'aaaa111' }, { sha: 'dddd444' }] }],
          files: [{ filename: 'src/outside-pr.ts', status: 'modified', patch: '@@ -1 +1 @@\n+x' }],
        }),
      logger: silentLogger,
    });
    assert.equal(mergeRes.isIncremental, false);
    assert.deepEqual(mergeRes.files, prFiles);

    // 4) 404 실패 폴백 및 forceFullDiff
    const fallbackRes = await fetchIncrementalFiles({
      repository: 'org/repo',
      lastReviewedSha: 'aaaa111',
      headSha: 'bbbb222',
      prFiles,
      token: 'tok',
      fetchImpl: async () => makeJsonResponse({ message: 'Not Found' }, 404),
      logger: silentLogger,
    });
    assert.equal(fallbackRes.isIncremental, false);
    assert.deepEqual(fallbackRes.files, prFiles);

    let compareCalled = false;
    const forcedRes = await fetchIncrementalFiles({
      repository: 'org/repo',
      lastReviewedSha: 'aaaa111',
      headSha: 'bbbb222',
      prFiles,
      forceFullDiff: true,
      token: 'tok',
      fetchImpl: async () => {
        compareCalled = true;
        return makeJsonResponse({ files: [] });
      },
      logger: silentLogger,
    });
    assert.equal(compareCalled, false);
    assert.equal(forcedRes.isIncremental, false);
  });

  it('대형 PR을 모듈 단위로 최대 3개 청크로 분할하고 단일 초대형 파일 빈 Diff를 방지한다', async () => {
    const dirs = ['src/pages', 'src/components', 'src/hooks', 'src/stores', 'src/api'];
    const bigFiles = dirs.flatMap((dir, idx) => [
      {
        filename: `${dir}/File${idx}A.tsx`,
        status: 'modified',
        patch: `@@ -1,1 +1,1 @@\n+${'a'.repeat(12_000)}`,
      },
      {
        filename: `${dir}/File${idx}B.tsx`,
        status: 'modified',
        patch: `@@ -1,1 +1,1 @@\n+${'b'.repeat(12_000)}`,
      },
    ]);

    const chunks = chunkFilesForReview(bigFiles, { targetChars: 28_000, maxChunks: 3 });
    assert.ok(chunks.length >= 2 && chunks.length <= 3, `chunks=${chunks.length}`);
    assert.equal(
      chunks.reduce((sum, c) => sum + c.length, 0),
      bigFiles.length,
    );

    const singleHuge = buildDiffContext(
      [
        {
          filename: 'src/HugeFile.tsx',
          status: 'modified',
          patch: `@@ -1,1 +1,1 @@\n+${'z'.repeat(80_000)}`,
        },
      ],
      300,
    );
    assert.ok(singleHuge.diffText.includes('src/HugeFile.tsx'));
    assert.equal(singleHuge.truncated, true);

    let callCount = 0;
    const res = await callLlmJson({
      providers: [
        {
          name: 'orcarouter',
          url: ORCAROUTER_URL,
          apiKey: 'orca-key',
          models: ['deepseek/deepseek-v4.1-flash-1214-free'],
        },
      ],
      systemPrompt: 'sys',
      userPrompt: 'FULL',
      getCompactUserPrompt: () => '   ',
      fetchImpl: async () => {
        callCount += 1;
        return makeJsonResponse({ error: 'too large' }, 413);
      },
      logger: silentLogger,
    });
    assert.equal(res, null);
    assert.equal(callCount, 1);
  });
});
