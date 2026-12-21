import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DISCORD_COLORS,
  buildReviewDiscordPayload,
  isValidDiscordWebhookUrl,
  notifyDiscordReview,
  sendDiscordEmbed,
} from './review/discord.mjs';
import { buildDiscordNotification, runDiscordNotify } from './discord-notify.mjs';
import { runCodeReview } from './code-review.mjs';

const VALID_REVIEW_WEBHOOK =
  'https://discord.com/api/webhooks/111111111111111111/secret-review-tok';
const VALID_ALERT_WEBHOOK =
  'https://discordapp.com/api/webhooks/222222222222222222/secret-alert-tok';
const VALID_FEED_WEBHOOK = 'https://discord.com/api/webhooks/333333333333333333/secret-feed-tok';

const FORBIDDEN_HYGIENE_REGEX = new RegExp(
  [
    ['co', 'authored', 'by'].join('-'),
    ['generated', 'with'].join('\\s+'),
    '\\u{1F916}',
    '\\u2014',
  ].join('|'),
  'iu',
);

function createMemoryLogger() {
  const logs = [];
  const warns = [];
  return {
    logs,
    warns,
    log: (...args) => logs.push(args.join(' ')),
    warn: (...args) => warns.push(args.join(' ')),
  };
}

function makeJsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function collectPayloadText(payload) {
  const parts = [payload?.username ?? ''];
  for (const embed of payload?.embeds ?? []) {
    parts.push(embed.title ?? '', embed.description ?? '', embed.footer?.text ?? '');
    for (const field of embed.fields ?? []) {
      parts.push(field.name ?? '', field.value ?? '');
    }
  }
  return parts.join('\n');
}

describe('isValidDiscordWebhookUrl', () => {
  it('discord.com과 discordapp.com 공식 웹훅 HTTPS URL만 허용한다', () => {
    assert.equal(isValidDiscordWebhookUrl(VALID_REVIEW_WEBHOOK), true);
    assert.equal(isValidDiscordWebhookUrl(VALID_ALERT_WEBHOOK), true);
    assert.equal(isValidDiscordWebhookUrl('http://discord.com/api/webhooks/111/token'), false);
    assert.equal(
      isValidDiscordWebhookUrl('https://evil.example.com/api/webhooks/111/token'),
      false,
    );
    assert.equal(isValidDiscordWebhookUrl('https://discord.com/api/webhooks/'), false);
    assert.equal(
      isValidDiscordWebhookUrl('https://discord.com/api/webhooks/111/token/../../admin'),
      false,
    );
    assert.equal(isValidDiscordWebhookUrl(''), false);
    assert.equal(isValidDiscordWebhookUrl(null), false);
  });
});

describe('sendDiscordEmbed', () => {
  it('URL 누락 또는 잘못된 URL이면 fetch를 호출하지 않고 예외 없이 실패 결과를 반환한다', async () => {
    let called = 0;
    const fetchImpl = async () => {
      called += 1;
      return new Response(null, { status: 204 });
    };
    const logger = createMemoryLogger();

    const missing = await sendDiscordEmbed({
      webhookUrl: '',
      embeds: [{ title: '테스트' }],
      fetchImpl,
      logger,
    });
    assert.deepEqual(missing, { sent: false, reason: 'missing_webhook_url' });

    const invalidUrl = 'https://evil.example.com/api/webhooks/999/top-secret-token';
    const invalid = await sendDiscordEmbed({
      webhookUrl: invalidUrl,
      embeds: [{ title: '테스트' }],
      fetchImpl,
      logger,
    });
    assert.deepEqual(invalid, { sent: false, reason: 'invalid_webhook_url' });
    assert.equal(called, 0);
    assert.equal(logger.warns.join('\n').includes(invalidUrl), false);
    assert.equal(logger.warns.join('\n').includes('top-secret-token'), false);
  });

  it('HTTP 실패와 네트워크 오류에도 예외를 전파하지 않고 로그에서 웹훅 URL과 토큰을 마스킹한다', async () => {
    const logger = createMemoryLogger();

    const httpFail = await sendDiscordEmbed({
      webhookUrl: VALID_REVIEW_WEBHOOK,
      embeds: [{ title: '테스트' }],
      fetchImpl: async () => new Response('rate limited', { status: 429 }),
      logger,
    });
    assert.equal(httpFail.sent, false);
    assert.equal(httpFail.reason, 'http_429');

    const netFail = await sendDiscordEmbed({
      webhookUrl: VALID_REVIEW_WEBHOOK,
      embeds: [{ title: '테스트' }],
      fetchImpl: async () => {
        throw new Error(`request to ${VALID_REVIEW_WEBHOOK} failed (token=secret-review-tok)`);
      },
      logger,
    });
    assert.deepEqual(netFail, { sent: false, reason: 'network_error' });

    const allWarns = logger.warns.join('\n');
    assert.equal(allWarns.includes(VALID_REVIEW_WEBHOOK), false);
    assert.equal(allWarns.includes('secret-review-tok'), false);
    assert.equal(allWarns.includes('[REDACTED]'), true);
  });

  it('Discord Embed 길이 상한과 출력 위생(AI 표시·로봇 이모지·엠 대시·모델명 0건)을 강제한다', async () => {
    let capturedBody = null;
    const result = await sendDiscordEmbed({
      webhookUrl: VALID_REVIEW_WEBHOOK,
      username: '요리조리 \u{1F916} 알림',
      embeds: [
        {
          title: `${'가'.repeat(300)} \u2014 deepseek`,
          description: `${'나'.repeat(4200)} ${['Co', 'Authored', 'By'].join('-')}: bot ${['Generated', 'with'].join(' ')} tool`,
          fields: [
            {
              name: '필드',
              value: `${'다'.repeat(1200)} \u{1F916} \u2014 glm-5.3`,
              inline: false,
            },
          ],
        },
      ],
      fetchImpl: async (_url, init) => {
        capturedBody = JSON.parse(init.body);
        return new Response(null, { status: 204 });
      },
      logger: createMemoryLogger(),
    });

    assert.equal(result.sent, true);
    assert.deepEqual(capturedBody.allowed_mentions, { parse: [] });
    const embed = capturedBody.embeds[0];
    assert.ok(embed.title.length <= 256);
    assert.ok(embed.description.length <= 4096);
    assert.ok(embed.fields[0].value.length <= 1024);

    const text = collectPayloadText(capturedBody);
    assert.equal(FORBIDDEN_HYGIENE_REGEX.test(text), false);
    assert.equal(/deepseek|glm-5\.3/i.test(text), false);
  });
});

describe('buildReviewDiscordPayload & notifyDiscordReview', () => {
  it('판정과 심각도에 따라 초록·노랑·빨강 색상과 필드를 구성한다', () => {
    const greenPayload = buildReviewDiscordPayload({
      repoLabel: 'FE',
      prNumber: 12,
      prTitle: '홈 스와이프 레이아웃 정리',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/12',
      author: 'junseo',
      score: 9,
      risk: '낮음',
      verdict: '머지 가능',
      reviewedFileCount: 3,
      findings: [],
      summary: '핵심 이슈 없이 안전하게 머지할 수 있습니다.',
    });
    const greenEmbed = greenPayload.embeds[0];
    assert.equal(greenEmbed.color, DISCORD_COLORS.GREEN);
    assert.equal(greenEmbed.title, '[FE] PR #12 코드 리뷰 완료');
    assert.equal(greenEmbed.url, 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/12');
    assert.equal(greenEmbed.fields.find((f) => f.name === '품질 점수')?.value, '9/10');
    assert.equal(
      greenEmbed.fields.find((f) => f.name === '지적 사항')?.value,
      'Critical 0, Major 0',
    );
    assert.equal(
      greenEmbed.fields.find((f) => f.name === '주요 지적'),
      undefined,
    );

    const yellowPayload = buildReviewDiscordPayload({
      prNumber: 13,
      prTitle: '검색 필터 상태 정리',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/13',
      author: 'minseo',
      score: 7,
      risk: '보통',
      verdict: '수정 후 머지 권장',
      reviewedFileCount: 5,
      findings: [
        { severity: 'Major', title: '디바운스 타이머 cleanup 누락' },
        { severity: 'Major', title: '빈 결과 포커스 이동 누락' },
        { severity: 'Major', title: '에러 토스트 중복 노출' },
        { severity: 'Major', title: '모바일 390px 가로 넘침' },
      ],
      summary: 'A'.repeat(400),
    });
    const yellowEmbed = yellowPayload.embeds[0];
    assert.equal(yellowEmbed.color, DISCORD_COLORS.YELLOW);
    const topField = yellowEmbed.fields.find((f) => f.name === '주요 지적')?.value ?? '';
    assert.equal(topField.includes('- **[Major]** 디바운스 타이머 cleanup 누락'), true);
    assert.equal(topField.includes('외 1건'), true);
    const summaryPart = yellowEmbed.description.split('\n\n')[1] ?? '';
    assert.ok(summaryPart.length <= 300);

    const redPayload = buildReviewDiscordPayload({
      prNumber: 14,
      prTitle: '결제 요청 핸들러',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/14',
      author: 'junseo',
      score: 4,
      risk: '높음',
      verdict: '필수 수정 필요',
      reviewedFileCount: 2,
      findings: [{ severity: 'Critical', title: '토큰 평문 localStorage 저장' }],
      summary: '치명적 보안 결함이 확인되었습니다.',
    });
    assert.equal(redPayload.embeds[0].color, DISCORD_COLORS.RED);
  });

  it('FE_FEED 우선(미설정 시 PR_REVIEW 폴백) 전송 및 Critical 시 CI_ALERT 이중 발송을 처리한다', async () => {
    const sentCalls = [];
    const fetchImpl = async (url, init) => {
      sentCalls.push({ url, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    };

    const urgentResult = await notifyDiscordReview({
      env: {
        DISCORD_WEBHOOK_FE_FEED: VALID_FEED_WEBHOOK,
        DISCORD_WEBHOOK_PR_REVIEW: VALID_REVIEW_WEBHOOK,
        DISCORD_WEBHOOK_CI_ALERT: VALID_ALERT_WEBHOOK,
      },
      fetchImpl,
      logger: createMemoryLogger(),
      prNumber: 42,
      prTitle: '인증 인터셉터 수정',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/42',
      author: 'junseo',
      score: 3,
      risk: '높음',
      verdict: '필수 수정 필요',
      reviewedFileCount: 2,
      findings: [{ severity: 'Critical', title: '만료 토큰 무한 재시도' }],
      summary: '치명적 루프 위험이 있습니다.',
    });

    assert.equal(urgentResult.review.sent, true);
    assert.equal(urgentResult.alert.sent, true);
    assert.equal(sentCalls.length, 2);
    assert.equal(sentCalls[0].url, VALID_FEED_WEBHOOK);
    assert.equal(sentCalls[1].url, VALID_ALERT_WEBHOOK);
    assert.equal(sentCalls[1].body.embeds[0].color, DISCORD_COLORS.RED);

    sentCalls.length = 0;
    const normalResult = await notifyDiscordReview({
      env: {
        DISCORD_WEBHOOK_FE_FEED: VALID_FEED_WEBHOOK,
        DISCORD_WEBHOOK_PR_REVIEW: VALID_REVIEW_WEBHOOK,
        DISCORD_WEBHOOK_CI_ALERT: VALID_ALERT_WEBHOOK,
      },
      fetchImpl,
      logger: createMemoryLogger(),
      prNumber: 43,
      prTitle: '버튼 간격 조정',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/43',
      author: 'junseo',
      score: 9,
      risk: '낮음',
      verdict: '머지 가능',
      reviewedFileCount: 1,
      findings: [],
      summary: '이상 없습니다.',
    });

    assert.equal(normalResult.review.sent, true);
    assert.equal(normalResult.alert.sent, false);
    assert.equal(sentCalls.length, 1);
    assert.equal(sentCalls[0].url, VALID_FEED_WEBHOOK);

    sentCalls.length = 0;
    const fallbackResult = await notifyDiscordReview({
      env: {
        DISCORD_WEBHOOK_PR_REVIEW: VALID_REVIEW_WEBHOOK,
        DISCORD_WEBHOOK_CI_ALERT: VALID_ALERT_WEBHOOK,
      },
      fetchImpl,
      logger: createMemoryLogger(),
      prNumber: 44,
      prTitle: '폴백 확인',
      prUrl: 'https://github.com/LGCNS-AM06-Final-TEAM4/frontend/pull/44',
      author: 'junseo',
      score: 8,
      risk: '낮음',
      verdict: '머지 가능',
      reviewedFileCount: 1,
      findings: [],
      summary: 'FE_FEED 미설정 시 PR_REVIEW로 폴백합니다.',
    });

    assert.equal(fallbackResult.review.sent, true);
    assert.equal(fallbackResult.alert.sent, false);
    assert.equal(sentCalls.length, 1);
    assert.equal(sentCalls[0].url, VALID_REVIEW_WEBHOOK);
  });
});

describe('code-review.mjs Discord best-effort 연동', () => {
  it('요약 코멘트 등록 후 Discord 전송이 실패해도 runCodeReview는 completed를 반환한다', async () => {
    const discordUrls = [];
    const fetchImpl = async (url, init = {}) => {
      const target = String(url);
      if (target === VALID_FEED_WEBHOOK) {
        discordUrls.push({ url: target, body: JSON.parse(init.body) });
        throw new Error(`network down for ${VALID_FEED_WEBHOOK}`);
      }
      if (target.endsWith('/pulls/77')) {
        return makeJsonResponse({
          title: '로그인 폼 정리',
          body: 'Closes #10',
          html_url: 'https://github.com/org/frontend/pull/77',
          user: { login: 'junseo' },
          head: { sha: 'abcdef1234567890' },
        });
      }
      if (target.includes('/pulls/77/files')) {
        return makeJsonResponse([
          {
            filename: 'src/Login.tsx',
            status: 'modified',
            patch:
              '@@ -1,2 +1,3 @@\n export const Login = () => {\n+  return <main>login</main>;\n };',
          },
        ]);
      }
      if (target.includes('/issues/77/comments') && init.method === 'POST') {
        return makeJsonResponse({ id: 901 }, 201);
      }
      if (target.includes('/issues/77/comments') || target.includes('/pulls/77/comments')) {
        return makeJsonResponse([]);
      }
      if (target.includes('/graphql')) {
        return makeJsonResponse({
          data: { repository: { pullRequest: { reviewThreads: { nodes: [] } } } },
        });
      }
      if (target.includes('/issues?labels=')) {
        return makeJsonResponse([]);
      }
      if (target.includes('orcarouter.ai')) {
        return makeJsonResponse({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  summary: '로그인 화면 구조를 간결하게 정리했습니다.',
                  score: 9,
                  risk: '낮음',
                  verdict: '머지 가능',
                  highlights: ['컴포넌트 책임이 명확합니다.'],
                  walkthrough: [{ path: 'src/Login.tsx', summary: '로그인 마크업 정리' }],
                  findings: [],
                }),
              },
            },
          ],
        });
      }
      return makeJsonResponse({}, 404);
    };

    const logger = createMemoryLogger();
    const result = await runCodeReview({
      env: {
        ORCAROUTER_API_KEY: 'orca-test-key',
        GITHUB_TOKEN: 'ghs-test-token',
        GITHUB_REPOSITORY: 'org/frontend',
        PR_NUMBER: '77',
        DISCORD_WEBHOOK_FE_FEED: VALID_FEED_WEBHOOK,
        DISCORD_WEBHOOK_PR_REVIEW: VALID_REVIEW_WEBHOOK,
      },
      fetchImpl,
      sleepImpl: async () => {},
      logger,
      useLocalCheckout: false,
    });

    assert.equal(result.status, 'completed');
    assert.equal(discordUrls.length, 1);
    assert.equal(discordUrls[0].url, VALID_FEED_WEBHOOK);
    assert.equal(discordUrls[0].body.embeds[0].title, '[FE] PR #77 코드 리뷰 완료');
    assert.equal(logger.warns.join('\n').includes(VALID_FEED_WEBHOOK), false);
  });
});

describe('discord-notify.mjs 4종 이벤트 필터링 및 알림 구성', () => {
  const baseEnv = {
    DISCORD_WEBHOOK_PR_REVIEW: VALID_REVIEW_WEBHOOK,
    DISCORD_WEBHOOK_CI_ALERT: VALID_ALERT_WEBHOOK,
    DISCORD_WEBHOOK_FE_FEED: VALID_FEED_WEBHOOK,
  };

  it('pull_request: draft는 무시하고 일반 오픈/준비는 파랑, 머지는 보라로 FE_FEED와 PR_REVIEW 둘 다 전송하며 중복 URL은 1회만 전송한다', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    };
    const logger = createMemoryLogger();

    const draftSkip = await runDiscordNotify({
      eventName: 'pull_request',
      event: {
        action: 'opened',
        pull_request: { number: 1, title: 'WIP', draft: true, merged: false },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(draftSkip, { status: 'skipped', reason: 'draft_pr' });
    assert.equal(calls.length, 0);

    const closedWithoutMerge = await runDiscordNotify({
      eventName: 'pull_request',
      event: {
        action: 'closed',
        pull_request: { number: 2, title: '닫힘', draft: false, merged: false },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(closedWithoutMerge, { status: 'skipped', reason: 'closed_without_merge' });

    const openedEvent = {
      action: 'opened',
      pull_request: {
        number: 21,
        title: '온보딩 단계 구현',
        html_url: 'https://github.com/org/frontend/pull/21',
        draft: false,
        merged: false,
        user: { login: 'junseo' },
        base: { ref: 'develop' },
        head: { ref: 'feat/2.1-onboarding' },
        additions: 120,
        deletions: 15,
        changed_files: 4,
        requested_reviewers: [{ login: 'minseo' }],
      },
    };

    const opened = await runDiscordNotify({
      eventName: 'pull_request',
      event: openedEvent,
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(opened.status, 'sent');
    assert.deepEqual(opened.webhookEnvKeys, [
      'DISCORD_WEBHOOK_FE_FEED',
      'DISCORD_WEBHOOK_PR_REVIEW',
    ]);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, VALID_FEED_WEBHOOK);
    assert.equal(calls[1].url, VALID_REVIEW_WEBHOOK);
    const openEmbed = calls[0].body.embeds[0];
    assert.equal(openEmbed.color, DISCORD_COLORS.BLUE);
    assert.equal(
      openEmbed.fields.find((f) => f.name === '브랜치')?.value,
      '`develop <- feat/2.1-onboarding`',
    );
    assert.equal(
      openEmbed.fields.find((f) => f.name === '변경 규모')?.value,
      '+120 / -15 (4 files)',
    );
    assert.equal(openEmbed.fields.find((f) => f.name === '요청된 리뷰어')?.value, 'minseo');

    calls.length = 0;
    const deduped = await runDiscordNotify({
      eventName: 'pull_request',
      event: openedEvent,
      env: {
        DISCORD_WEBHOOK_FE_FEED: VALID_FEED_WEBHOOK,
        DISCORD_WEBHOOK_PR_REVIEW: VALID_FEED_WEBHOOK,
      },
      fetchImpl,
      logger,
    });
    assert.equal(deduped.status, 'sent');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, VALID_FEED_WEBHOOK);

    calls.length = 0;
    const merged = await runDiscordNotify({
      eventName: 'pull_request',
      event: {
        action: 'closed',
        pull_request: {
          number: 21,
          title: '온보딩 단계 구현',
          html_url: 'https://github.com/org/frontend/pull/21',
          draft: false,
          merged: true,
          user: { login: 'junseo' },
          base: { ref: 'develop' },
          head: { ref: 'feat/2.1-onboarding' },
          additions: 120,
          deletions: 15,
          changed_files: 4,
          requested_reviewers: [],
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(merged.status, 'sent');
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, VALID_FEED_WEBHOOK);
    assert.equal(calls[1].url, VALID_REVIEW_WEBHOOK);
    assert.equal(calls[0].body.embeds[0].color, DISCORD_COLORS.PURPLE);
    assert.equal(calls[0].body.embeds[0].title, '[FE] PR #21 머지 완료');
  });

  it('pull_request_review: Bot 리뷰와 commented는 무시하고 approved/changes_requested만 FE_FEED로 전송한다', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    };
    const logger = createMemoryLogger();

    const botSkip = await runDiscordNotify({
      eventName: 'pull_request_review',
      event: {
        action: 'submitted',
        review: { state: 'approved', user: { login: 'github-actions[bot]', type: 'Bot' } },
        pull_request: { number: 30, title: 'PR', user: { login: 'junseo' } },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(botSkip, { status: 'skipped', reason: 'bot_review' });

    const commentSkip = await runDiscordNotify({
      eventName: 'pull_request_review',
      event: {
        action: 'submitted',
        review: { state: 'commented', user: { login: 'minseo', type: 'User' } },
        pull_request: { number: 30, title: 'PR', user: { login: 'junseo' } },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(commentSkip, { status: 'skipped', reason: 'ignored_review_state' });
    assert.equal(calls.length, 0);

    const approved = await runDiscordNotify({
      eventName: 'pull_request_review',
      event: {
        action: 'submitted',
        review: {
          state: 'approved',
          body: '깔끔합니다.',
          html_url: 'https://github.com/org/frontend/pull/30#pullrequestreview-1',
          user: { login: 'minseo', type: 'User' },
        },
        pull_request: {
          number: 30,
          title: '카드 컴포넌트 분리',
          html_url: 'https://github.com/org/frontend/pull/30',
          user: { login: 'junseo' },
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(approved.status, 'sent');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, VALID_FEED_WEBHOOK);
    assert.equal(calls[0].body.embeds[0].color, DISCORD_COLORS.GREEN);

    const changesReq = await runDiscordNotify({
      eventName: 'pull_request_review',
      event: {
        action: 'submitted',
        review: {
          state: 'changes_requested',
          body: '포커스 복귀 처리가 필요합니다.',
          html_url: 'https://github.com/org/frontend/pull/30#pullrequestreview-2',
          user: { login: 'minseo', type: 'User' },
        },
        pull_request: {
          number: 30,
          title: '카드 컴포넌트 분리',
          html_url: 'https://github.com/org/frontend/pull/30',
          user: { login: 'junseo' },
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(changesReq.status, 'sent');
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, VALID_FEED_WEBHOOK);
    assert.equal(calls[1].body.embeds[0].color, DISCORD_COLORS.ORANGE);
  });

  it('push: feature/* 브랜치는 무시하고 develop/main만 FE_FEED로 상위 5커밋과 Compare 링크를 전송한다', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    };
    const logger = createMemoryLogger();

    const featureSkip = await runDiscordNotify({
      eventName: 'push',
      event: {
        ref: 'refs/heads/feature/wip-test',
        commits: [{ id: '1234567890', message: 'wip' }],
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(featureSkip, { status: 'skipped', reason: 'ignored_branch' });
    assert.equal(calls.length, 0);

    const commits = Array.from({ length: 7 }, (_, i) => ({
      id: `abcde0${i}999999999`,
      message: `feat: 작업 ${i + 1}\n상세 설명`,
    }));

    const developPush = await runDiscordNotify({
      eventName: 'push',
      event: {
        ref: 'refs/heads/develop',
        pusher: { name: 'junseo' },
        compare: 'https://github.com/org/frontend/compare/aaa...bbb',
        commits,
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(developPush.status, 'sent');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, VALID_FEED_WEBHOOK);
    const embed = calls[0].body.embeds[0];
    assert.equal(embed.title, '[FE] develop 브랜치 푸시 (7건)');
    const commitField = embed.fields.find((f) => f.name === '커밋 목록')?.value ?? '';
    assert.equal(commitField.includes('`abcde00` feat: 작업 1'), true);
    assert.equal(commitField.includes('`abcde04` feat: 작업 5'), true);
    assert.equal(commitField.includes('`abcde05`'), false);
    assert.equal(commitField.includes('외 2건'), true);
    assert.equal(
      embed.fields.find((f) => f.name === 'Compare')?.value.includes('compare/aaa...bbb'),
      true,
    );
  });

  it('workflow_run: success와 discord-notify 자체 실패는 무시하고 CI failure만 CI_ALERT로 전송한다', async () => {
    const calls = [];
    const fetchImpl = async (url, init) => {
      calls.push({ url, body: JSON.parse(init.body) });
      return new Response(null, { status: 204 });
    };
    const logger = createMemoryLogger();

    const successSkip = await runDiscordNotify({
      eventName: 'workflow_run',
      event: {
        action: 'completed',
        workflow_run: { name: 'ci', conclusion: 'success', head_branch: 'develop' },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(successSkip, { status: 'skipped', reason: 'not_failure' });

    const selfSkip = await runDiscordNotify({
      eventName: 'workflow_run',
      event: {
        action: 'completed',
        workflow_run: {
          name: 'discord-notify',
          path: '.github/workflows/discord-notify.yml',
          conclusion: 'failure',
          head_branch: 'develop',
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.deepEqual(selfSkip, { status: 'skipped', reason: 'self_workflow' });
    assert.equal(calls.length, 0);

    const failureAlert = await runDiscordNotify({
      eventName: 'workflow_run',
      event: {
        action: 'completed',
        workflow_run: {
          name: 'ci',
          conclusion: 'failure',
          head_branch: 'develop',
          html_url: 'https://github.com/org/frontend/actions/runs/555',
          triggering_actor: { login: 'junseo' },
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(failureAlert.status, 'sent');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, VALID_ALERT_WEBHOOK);
    assert.deepEqual(calls[0].body.allowed_mentions, { parse: [] });
    const embed = calls[0].body.embeds[0];
    assert.equal(embed.color, DISCORD_COLORS.RED);
    assert.equal(embed.title, '[FE] 워크플로 실패: ci');
    assert.equal(embed.fields.find((f) => f.name === '실행자')?.value, 'junseo');
    assert.equal(
      embed.fields.find((f) => f.name === '실패 로그')?.value.includes('/actions/runs/555'),
      true,
    );

    const prRulesFailure = await runDiscordNotify({
      eventName: 'workflow_run',
      event: {
        action: 'completed',
        workflow_run: {
          name: 'pr-rules',
          path: '.github/workflows/pr-rules.yml',
          conclusion: 'failure',
          head_branch: 'feat/1.1-sample',
          html_url: 'https://github.com/org/frontend/actions/runs/556',
          triggering_actor: { login: 'minseo' },
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(prRulesFailure.status, 'sent');
    assert.equal(prRulesFailure.webhookEnvKey, 'DISCORD_WEBHOOK_FE_FEED');
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, VALID_FEED_WEBHOOK);
    assert.deepEqual(calls[1].body.allowed_mentions, { parse: [] });
    assert.equal(calls[1].body.embeds[0].title, '[FE] 워크플로 실패: pr-rules');

    const deployFailure = await runDiscordNotify({
      eventName: 'workflow_run',
      event: {
        action: 'completed',
        workflow_run: {
          name: 'deploy',
          path: '.github/workflows/deploy.yml',
          conclusion: 'failure',
          head_branch: 'main',
          html_url: 'https://github.com/org/frontend/actions/runs/557',
          triggering_actor: { login: 'junseo' },
        },
      },
      env: baseEnv,
      fetchImpl,
      logger,
    });
    assert.equal(deployFailure.status, 'sent');
    assert.equal(deployFailure.webhookEnvKey, 'DISCORD_WEBHOOK_CI_ALERT');
    assert.equal(calls.length, 3);
    assert.equal(calls[2].url, VALID_ALERT_WEBHOOK);
    assert.equal(calls[2].body.embeds[0].title, '[FE] 워크플로 실패: deploy');
  });

  it('모든 이벤트 알림 출력에 AI 표시·로봇 이모지·엠 대시가 포함되지 않는다', async () => {
    const noisyInputs = [
      [
        'pull_request',
        {
          action: 'opened',
          pull_request: {
            number: 99,
            title: `PR 제목 \u2014 \u{1F916} ${['Co', 'Authored', 'By'].join('-')}`,
            html_url: 'https://github.com/org/frontend/pull/99',
            draft: false,
            merged: false,
            user: { login: 'junseo' },
            base: { ref: 'develop' },
            head: { ref: 'feat/1-test' },
          },
        },
      ],
      [
        'pull_request_review',
        {
          action: 'submitted',
          review: {
            state: 'approved',
            body: `좋아요 \u2014 ${['Generated', 'with'].join(' ')} \u{1F916}`,
            user: { login: 'minseo', type: 'User' },
          },
          pull_request: { number: 99, title: '테스트', user: { login: 'junseo' } },
        },
      ],
      [
        'push',
        {
          ref: 'refs/heads/develop',
          pusher: { name: 'junseo' },
          compare: 'https://github.com/org/frontend/compare/a...b',
          commits: [{ id: '1234567', message: 'feat: 정리 \u2014 \u{1F916}' }],
        },
      ],
      [
        'workflow_run',
        {
          action: 'completed',
          workflow_run: {
            name: 'ci',
            conclusion: 'failure',
            head_branch: 'develop',
            html_url: 'https://github.com/org/frontend/actions/runs/1',
            actor: { login: 'junseo' },
          },
        },
      ],
    ];

    const sentBodies = [];
    for (const [eventName, event] of noisyInputs) {
      assert.equal(Boolean(buildDiscordNotification(eventName, event).embeds?.length), true);
      await runDiscordNotify({
        eventName,
        event,
        env: baseEnv,
        fetchImpl: async (_url, init) => {
          sentBodies.push(JSON.parse(init.body));
          return new Response(null, { status: 204 });
        },
        logger: createMemoryLogger(),
      });
    }

    assert.equal(sentBodies.length, 5);
    for (const body of sentBodies) {
      const text = collectPayloadText(body);
      assert.equal(FORBIDDEN_HYGIENE_REGEX.test(text), false, `hygiene violation in: ${text}`);
    }
  });
});
