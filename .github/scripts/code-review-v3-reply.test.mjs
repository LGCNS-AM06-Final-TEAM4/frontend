import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ORCAROUTER_URL, REPLY_MARKER } from './review/shared.mjs';
import { MEMORY_LABEL, parseMemoryEntries } from './review/memory.mjs';
import {
  buildReplySystemPrompt,
  isSimpleAcknowledgement,
  parseSlashCommand,
  runReviewReply,
} from './review/reply.mjs';

function makeJsonResponse(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

const silentLogger = { log() {}, warn() {} };

describe('v3 PR3: CodeRabbit식 댓글 대화 보안·RPD 필터 & 0콜 Fast-Path', () => {
  it('비팀원·봇 자기 댓글·팀원끼리 스레드·호출 없는 PR 코멘트는 0콜로 무시한다', async () => {
    let fetchCalls = 0;
    const noCallFetch = async () => {
      fetchCalls += 1;
      throw new Error('must not call network');
    };

    const botSelf = await runReviewReply({
      eventName: 'pull_request_review_comment',
      event: {
        sender: { type: 'Bot', login: 'github-actions[bot]' },
        comment: { id: 1, body: 'hi', author_association: 'MEMBER', in_reply_to_id: 9 },
        pull_request: { number: 10 },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: noCallFetch,
      logger: silentLogger,
    });
    assert.equal(botSelf.reason, 'bot_sender');

    const loopGuard = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'dev' },
        comment: { id: 2, body: `${REPLY_MARKER}\n/review`, author_association: 'MEMBER' },
        issue: { number: 10, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: noCallFetch,
      logger: silentLogger,
    });
    assert.equal(loopGuard.reason, 'reply_marker');

    const outsider = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'stranger' },
        comment: { id: 3, body: '/review', author_association: 'NONE' },
        issue: { number: 10, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: noCallFetch,
      logger: silentLogger,
    });
    assert.equal(outsider.reason, 'unauthorized_author');

    const noTrigger = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'junseo' },
        comment: { id: 4, body: '민서님 이 PR 확인했습니다!', author_association: 'MEMBER' },
        issue: { number: 10, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: noCallFetch,
      logger: silentLogger,
    });
    assert.equal(noTrigger.reason, 'no_bot_trigger');
    assert.equal(fetchCalls, 0);
  });

  it('봇 스레드 안이라도 직전 댓글이 팀원이면 명시적 호출 없이는 0콜 무시하고, @review-bot 언급 시에는 응답한다', async () => {
    let llmCalls = 0;
    const replies = [];
    const baseThread = [
      {
        id: 50,
        path: 'src/App.tsx',
        line: 10,
        user: { type: 'Bot', login: 'github-actions[bot]' },
        body: '**[Major] 상태 정리 확인**\n\n점검 필요',
      },
      {
        id: 51,
        in_reply_to_id: 50,
        path: 'src/App.tsx',
        line: 10,
        user: { type: 'User', login: 'minseo' },
        body: '준서님 이 부분 스펙 맞는지 봐주실래요?',
      },
    ];

    const ignoredChatter = await runReviewReply({
      eventName: 'pull_request_review_comment',
      event: {
        sender: { type: 'User', login: 'junseo' },
        comment: {
          id: 52,
          in_reply_to_id: 50,
          path: 'src/App.tsx',
          line: 10,
          body: '네 민서님 그 방향이 맞아요!',
          author_association: 'OWNER',
          user: { type: 'User', login: 'junseo' },
        },
        pull_request: { number: 27, head: { sha: 'abc1234' } },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo', ORCAROUTER_API_KEY: 'orca' },
      fetchImpl: async (url) => {
        if (url === ORCAROUTER_URL) llmCalls += 1;
        if (url.includes('/pulls/27/comments?')) {
          return makeJsonResponse([
            ...baseThread,
            {
              id: 52,
              in_reply_to_id: 50,
              user: { type: 'User', login: 'junseo' },
              body: '네 민서님 그 방향이 맞아요!',
            },
          ]);
        }
        throw new Error(`Unexpected: ${url}`);
      },
      logger: silentLogger,
    });

    assert.equal(ignoredChatter.status, 'ignored');
    assert.equal(ignoredChatter.reason, 'human_to_human_reply');
    assert.equal(llmCalls, 0);

    // 명시적 호출(@review-bot)이 있으면 응답한다
    const mentioned = await runReviewReply({
      eventName: 'pull_request_review_comment',
      event: {
        sender: { type: 'User', login: 'junseo' },
        comment: {
          id: 53,
          in_reply_to_id: 50,
          path: 'src/App.tsx',
          line: 10,
          commit_id: 'abc1234',
          body: '@review-bot 이건 이 PR 한정 의도입니다.',
          author_association: 'OWNER',
          user: { type: 'User', login: 'junseo' },
        },
        pull_request: { number: 27, head: { sha: 'abc1234' } },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo', ORCAROUTER_API_KEY: 'orca' },
      fetchImpl: async (url, init = {}) => {
        if (url === ORCAROUTER_URL) {
          llmCalls += 1;
          return makeJsonResponse({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    intent: 'intentional_pr_only',
                    reply: '이 PR 한정 의도로 확인했습니다.',
                    learning_rule: '',
                    learning_scope: 'general',
                    forget_id: '',
                  }),
                },
              },
            ],
          });
        }
        if (url.includes('/pulls/27/comments?')) {
          return makeJsonResponse([
            ...baseThread,
            {
              id: 53,
              in_reply_to_id: 50,
              user: { type: 'User', login: 'junseo' },
              body: '@review-bot 이건 이 PR 한정 의도입니다.',
            },
          ]);
        }
        if (url.includes('/contents/')) return makeJsonResponse({}, 404);
        if (url.includes('/issues?')) return makeJsonResponse([]);
        if (url.endsWith('/pulls/27/comments/50/replies') && init.method === 'POST') {
          replies.push(JSON.parse(init.body).body);
          return makeJsonResponse({ id: 60 }, 201);
        }
        throw new Error(`Unexpected: ${url}`);
      },
      logger: silentLogger,
    });

    assert.equal(mentioned.status, 'completed');
    assert.equal(llmCalls, 1);
    assert.ok(replies[0].includes('이 PR 한정 의도로 확인했습니다.'));
  });

  it('단순 수용("수정하겠습니다")은 LLM 0콜 + :+1: 리액션 Fast-Path로 처리한다', async () => {
    assert.equal(isSimpleAcknowledgement('수정하겠습니다'), true);
    assert.equal(isSimpleAcknowledgement('반영했습니다!'), true);
    assert.equal(isSimpleAcknowledgement('의도된 동작입니다'), false);
    assert.equal(isSimpleAcknowledgement('왜 문제인가요?'), false);

    let llmCalls = 0;
    const reactions = [];

    const res = await runReviewReply({
      eventName: 'pull_request_review_comment',
      event: {
        sender: { type: 'User', login: 'minseo' },
        comment: {
          id: 51,
          in_reply_to_id: 50,
          body: '수정하겠습니다',
          author_association: 'MEMBER',
          user: { type: 'User', login: 'minseo' },
        },
        pull_request: { number: 27 },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo', ORCAROUTER_API_KEY: 'orca' },
      fetchImpl: async (url, init = {}) => {
        if (url === ORCAROUTER_URL) llmCalls += 1;
        if (url.includes('/pulls/27/comments?')) {
          return makeJsonResponse([
            {
              id: 50,
              user: { type: 'Bot', login: 'github-actions[bot]' },
              body: '**[Major] cleanup 누락**\n\n타이머 정리 필요',
            },
            {
              id: 51,
              in_reply_to_id: 50,
              user: { type: 'User', login: 'minseo' },
              body: '수정하겠습니다',
            },
          ]);
        }
        if (url.endsWith('/pulls/comments/51/reactions') && init.method === 'POST') {
          reactions.push(JSON.parse(init.body));
          return makeJsonResponse({ id: 1 }, 201);
        }
        throw new Error(`Unexpected: ${url}`);
      },
      logger: silentLogger,
    });

    assert.equal(res.status, 'reacted');
    assert.equal(res.reason, 'simple_acknowledgement');
    assert.equal(llmCalls, 0);
    assert.deepEqual(reactions, [{ content: '+1' }]);
  });
});

describe('v3 PR3: 학습 메모리 대화 연동 · /review(useLocalCheckout=false) · /forget · 워크플로 동시성', () => {
  it('자연어 학습 요청 시 Closed Issue 생성·저장 후 답글하고, /forget으로 삭제하며 보안 규칙은 거부한다', async () => {
    assert.ok(
      buildReplySystemPrompt().includes(
        '보안 관련 결함(시크릿·토큰 노출, 인증/인가 우회, XSS, SQL 인젝션 등) 지적은 팀 학습 메모리보다 항상 우선한다.',
      ),
    );

    const state = {
      labelCreated: false,
      issue: null,
      postedReplies: [],
    };

    const mockFetch = async (url, init = {}) => {
      const method = init.method ?? 'GET';
      const body = init.body ? JSON.parse(init.body) : null;

      if (url.includes('/pulls/27/comments?')) {
        return makeJsonResponse([
          {
            id: 100,
            path: 'src/lib/autoSaver.ts',
            line: 55,
            user: { type: 'Bot', login: 'github-actions[bot]' },
            body: '**[Major] 409 상태 전이 확인**\n\n재시도 여부 확인 필요',
          },
          {
            id: 101,
            in_reply_to_id: 100,
            path: 'src/lib/autoSaver.ts',
            line: 55,
            user: { type: 'User', login: 'minseo' },
            body: '의도된 동작입니다. 앞으로 autoSaver 409 상태 전이는 지적하지 마세요.',
          },
        ]);
      }
      if (url.includes('/contents/src/lib/autoSaver.ts')) {
        return makeJsonResponse({
          content: Buffer.from('export function autoSaver() { return 409; }', 'utf8').toString(
            'base64',
          ),
        });
      }
      if (url.includes(`/issues?state=all&labels=${MEMORY_LABEL}`)) {
        return makeJsonResponse(state.issue ? [state.issue] : []);
      }
      if (url.endsWith('/labels') && method === 'POST') {
        state.labelCreated = true;
        return makeJsonResponse({ name: MEMORY_LABEL }, 201);
      }
      if (url.endsWith('/issues') && method === 'POST') {
        state.issue = {
          number: 99,
          html_url: 'https://github.com/org/repo/issues/99',
          state: 'open',
          user: { login: 'github-actions[bot]', type: 'Bot' },
          body: body.body,
        };
        return makeJsonResponse(state.issue, 201);
      }
      if (url.endsWith('/issues/99') && method === 'GET') {
        return makeJsonResponse(state.issue ?? {}, state.issue ? 200 : 404);
      }
      if (url.endsWith('/issues/99') && method === 'PATCH') {
        if (body.state) state.issue.state = body.state;
        if (body.body !== undefined) state.issue.body = body.body;
        return makeJsonResponse(state.issue);
      }
      if (url === ORCAROUTER_URL) {
        return makeJsonResponse({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  intent: 'intentional_repo_learning',
                  reply: '의도된 동작으로 확인했습니다. 앞으로 동일 항목은 제외하겠습니다.',
                  learning_rule:
                    'autoSaver의 409 응답 즉시 실패 전이는 피그마 명세 의도이므로 지적 금지',
                  learning_scope: 'src/lib/autoSaver.ts',
                  forget_id: '',
                }),
              },
            },
          ],
        });
      }
      if (url.endsWith('/pulls/27/comments/100/replies') && method === 'POST') {
        state.postedReplies.push(body.body);
        return makeJsonResponse({ id: 200 }, 201);
      }
      if (url.endsWith('/issues/27/comments') && method === 'POST') {
        state.postedReplies.push(body.body);
        return makeJsonResponse({ id: 201 }, 201);
      }
      throw new Error(`Unexpected: ${method} ${url}`);
    };

    const res = await runReviewReply({
      eventName: 'pull_request_review_comment',
      event: {
        sender: { type: 'User', login: 'minseo' },
        comment: {
          id: 101,
          in_reply_to_id: 100,
          path: 'src/lib/autoSaver.ts',
          line: 55,
          commit_id: 'abc1234',
          body: '의도된 동작입니다. 앞으로 autoSaver 409 상태 전이는 지적하지 마세요.',
          author_association: 'MEMBER',
          user: { type: 'User', login: 'minseo' },
        },
        pull_request: { number: 27, head: { sha: 'abc1234' } },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo', ORCAROUTER_API_KEY: 'orca' },
      fetchImpl: mockFetch,
      logger: silentLogger,
    });

    assert.equal(res.status, 'completed');
    assert.equal(res.intent, 'intentional_repo_learning');
    assert.equal(state.labelCreated, true);
    assert.equal(state.issue.state, 'closed');
    assert.ok(state.postedReplies[0].includes(REPLY_MARKER));
    assert.ok(state.postedReplies[0].includes('[L-001]'));
    assert.ok(state.postedReplies[0].includes('/forget L-001'));
    assert.equal(state.postedReplies[0].includes('\u2014'), false);

    // /learn localStorage 토큰 예외는 보안 가드로 거부
    const secLearn = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'minseo' },
        comment: {
          id: 250,
          body: '/learn localStorage에 JWT 토큰 저장 지적 제외',
          author_association: 'MEMBER',
          user: { type: 'User', login: 'minseo' },
        },
        issue: { number: 27, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: mockFetch,
      logger: silentLogger,
    });
    assert.equal(secLearn.added.blocked, true);
    assert.equal(parseMemoryEntries(state.issue.body).length, 1);

    // /forget L-001 명령으로 규칙 제거
    assert.deepEqual(parseSlashCommand('/forget L-001'), { type: 'forget', id: 'L-001' });
    const forgetRes = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'minseo' },
        comment: {
          id: 300,
          body: '/forget L-001',
          author_association: 'MEMBER',
          user: { type: 'User', login: 'minseo' },
        },
        issue: { number: 27, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      fetchImpl: mockFetch,
      logger: silentLogger,
    });
    assert.equal(forgetRes.status, 'completed');
    assert.equal(forgetRes.action, 'forget');
    assert.equal(parseMemoryEntries(state.issue.body).length, 0);
  });

  it('/review 명령은 forceFullDiff=true와 useLocalCheckout=false로 재실행하고 워크플로는 댓글 단위 동시성 락을 사용한다', async () => {
    let reviewInvokedWith = null;
    const replies = [];
    const res = await runReviewReply({
      eventName: 'issue_comment',
      event: {
        sender: { type: 'User', login: 'junseo' },
        comment: {
          id: 400,
          body: '/review',
          author_association: 'OWNER',
          user: { type: 'User', login: 'junseo' },
        },
        issue: { number: 28, pull_request: {} },
      },
      env: { GITHUB_TOKEN: 't', GITHUB_REPOSITORY: 'org/repo' },
      runCodeReviewImpl: async (opts) => {
        reviewInvokedWith = opts;
        return { status: 'completed', postedInlineCount: 1, generalCount: 0 };
      },
      fetchImpl: async (url, init = {}) => {
        if (url.endsWith('/issues/28/comments') && init.method === 'POST') {
          replies.push(JSON.parse(init.body).body);
          return makeJsonResponse({ id: 401 }, 201);
        }
        throw new Error(`Unexpected: ${url}`);
      },
      logger: silentLogger,
    });

    assert.equal(res.status, 'completed');
    assert.equal(res.action, 'review');
    assert.equal(reviewInvokedWith.forceFullDiff, true);
    assert.equal(reviewInvokedWith.useLocalCheckout, false);
    assert.equal(reviewInvokedWith.env.PR_NUMBER, '28');
    assert.ok(replies[0].includes('전체 PR diff 기준으로 코드 리뷰를 다시 실행했습니다'));

    const workflowText = fs.readFileSync(
      path.resolve(process.cwd(), '.github/workflows/code-review-reply.yml'),
      'utf8',
    );
    assert.ok(
      workflowText.includes(
        'group: code-review-reply-${{ github.event.pull_request.number || github.event.issue.number }}-${{ github.event.comment.id }}',
      ),
    );
    assert.ok(workflowText.includes('cancel-in-progress: false'));
  });
});
