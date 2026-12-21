import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DISCORD_COLORS, sendDiscordEmbed, truncateText } from './review/discord.mjs';
import { redactSecrets } from './review/shared.mjs';

const REPO_LABEL = 'FE';
const ALLOWED_PUSH_REFS = new Set(['refs/heads/develop', 'refs/heads/main']);
const MAX_PUSH_COMMITS = 5;
const MAX_REVIEW_BODY_LEN = 300;
const SELF_WORKFLOW_NAME = 'discord-notify';

function buildPullRequestNotification(event) {
  const action = event?.action;
  const pr = event?.pull_request;
  if (!pr || typeof pr !== 'object') {
    return { skipReason: 'missing_pull_request' };
  }

  const allowedActions = new Set(['opened', 'reopened', 'ready_for_review', 'closed']);
  if (!allowedActions.has(action)) {
    return { skipReason: 'ignored_pr_action' };
  }

  const isMerged = action === 'closed' && pr.merged === true;
  if (action === 'closed' && !isMerged) {
    return { skipReason: 'closed_without_merge' };
  }
  if (!isMerged && pr.draft === true) {
    return { skipReason: 'draft_pr' };
  }

  const titleByAction = {
    opened: `[${REPO_LABEL}] PR #${pr.number} 열림`,
    reopened: `[${REPO_LABEL}] PR #${pr.number} 다시 열림`,
    ready_for_review: `[${REPO_LABEL}] PR #${pr.number} 리뷰 준비 완료`,
    closed: `[${REPO_LABEL}] PR #${pr.number} 머지 완료`,
  };

  const reviewers = Array.isArray(pr.requested_reviewers)
    ? pr.requested_reviewers.map((r) => r?.login).filter(Boolean)
    : [];
  const baseRef = pr.base?.ref ?? '-';
  const headRef = pr.head?.ref ?? '-';
  const additions = Number.isFinite(pr.additions) ? pr.additions : 0;
  const deletions = Number.isFinite(pr.deletions) ? pr.deletions : 0;
  const changedFiles = Number.isFinite(pr.changed_files) ? pr.changed_files : 0;

  return {
    webhookEnvKeys: ['DISCORD_WEBHOOK_FE_FEED', 'DISCORD_WEBHOOK_PR_REVIEW'],
    username: '요리조리 PR 알림',
    embeds: [
      {
        title: titleByAction[action],
        url: pr.html_url,
        description: pr.title || '',
        color: isMerged ? DISCORD_COLORS.PURPLE : DISCORD_COLORS.BLUE,
        fields: [
          { name: '작성자', value: pr.user?.login || '-', inline: true },
          { name: '브랜치', value: `\`${baseRef} <- ${headRef}\``, inline: true },
          {
            name: '변경 규모',
            value: `+${additions} / -${deletions} (${changedFiles} files)`,
            inline: true,
          },
          {
            name: '요청된 리뷰어',
            value: reviewers.length > 0 ? reviewers.join(', ') : '미지정',
            inline: false,
          },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function buildPullRequestReviewNotification(event) {
  if (event?.action !== 'submitted') {
    return { skipReason: 'ignored_review_action' };
  }

  const review = event?.review;
  const pr = event?.pull_request;
  if (!review || !pr) {
    return { skipReason: 'missing_review_payload' };
  }

  if (review.user?.type === 'Bot') {
    return { skipReason: 'bot_review' };
  }

  const state = String(review.state ?? '').toLowerCase();
  if (state !== 'approved' && state !== 'changes_requested') {
    return { skipReason: 'ignored_review_state' };
  }

  const isApproved = state === 'approved';
  const title = isApproved
    ? `[${REPO_LABEL}] PR #${pr.number} 승인됨`
    : `[${REPO_LABEL}] PR #${pr.number} 수정 요청`;
  const reviewBody = truncateText(review.body || '', MAX_REVIEW_BODY_LEN);
  const descriptionParts = [];
  if (pr.title) descriptionParts.push(`**${pr.title}**`);
  if (reviewBody) descriptionParts.push(reviewBody);

  return {
    webhookEnvKeys: ['DISCORD_WEBHOOK_FE_FEED'],
    username: '요리조리 PR 알림',
    embeds: [
      {
        title,
        url: review.html_url || pr.html_url,
        description: descriptionParts.join('\n\n'),
        color: isApproved ? DISCORD_COLORS.GREEN : DISCORD_COLORS.ORANGE,
        fields: [
          { name: '리뷰어', value: review.user?.login || '-', inline: true },
          { name: '작성자', value: pr.user?.login || '-', inline: true },
          { name: '상태', value: isApproved ? '승인' : '수정 요청', inline: true },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function buildPushNotification(event) {
  const ref = String(event?.ref ?? '');
  if (!ALLOWED_PUSH_REFS.has(ref)) {
    return { skipReason: 'ignored_branch' };
  }
  if (event?.deleted === true) {
    return { skipReason: 'deleted_branch' };
  }

  const branch = ref.replace('refs/heads/', '');
  const commits = Array.isArray(event?.commits) ? event.commits : [];
  if (commits.length === 0) {
    return { skipReason: 'no_commits' };
  }

  const pusher = event?.pusher?.name || event?.sender?.login || '-';
  const commitLines = commits.slice(0, MAX_PUSH_COMMITS).map((commit) => {
    const shortSha = String(commit?.id ?? '').slice(0, 7) || 'unknown';
    const firstLine = String(commit?.message ?? '')
      .split(/\r?\n/)[0]
      .trim();
    return `- \`${shortSha}\` ${firstLine || '(메시지 없음)'}`;
  });
  if (commits.length > MAX_PUSH_COMMITS) {
    commitLines.push(`외 ${commits.length - MAX_PUSH_COMMITS}건`);
  }

  const compareUrl = event?.compare || '';
  const fields = [
    { name: '브랜치', value: `\`${branch}\``, inline: true },
    { name: '푸셔', value: pusher, inline: true },
    { name: '커밋 건수', value: `${commits.length}건`, inline: true },
    { name: '커밋 목록', value: commitLines.join('\n'), inline: false },
  ];

  if (compareUrl) {
    fields.push({ name: 'Compare', value: `[변경 내역 보기](${compareUrl})`, inline: false });
  }

  return {
    webhookEnvKeys: ['DISCORD_WEBHOOK_FE_FEED'],
    username: '요리조리 FE 피드',
    embeds: [
      {
        title: `[${REPO_LABEL}] ${branch} 브랜치 푸시 (${commits.length}건)`,
        url: compareUrl || undefined,
        color: branch === 'main' ? DISCORD_COLORS.PURPLE : DISCORD_COLORS.BLUE,
        fields,
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function buildWorkflowRunNotification(event) {
  if (event?.action !== 'completed') {
    return { skipReason: 'ignored_workflow_action' };
  }

  const run = event?.workflow_run;
  if (!run || typeof run !== 'object') {
    return { skipReason: 'missing_workflow_run' };
  }

  if (run.conclusion !== 'failure') {
    return { skipReason: 'not_failure' };
  }

  const workflowName = String(run.name ?? '').trim();
  const workflowPath = String(run.path ?? '').trim();
  if (workflowName === SELF_WORKFLOW_NAME || workflowPath.endsWith(`/${SELF_WORKFLOW_NAME}.yml`)) {
    return { skipReason: 'self_workflow' };
  }

  const isPrRules = workflowName === 'pr-rules' || workflowPath.endsWith('/pr-rules.yml');
  const actor = run.triggering_actor?.login || run.actor?.login || '-';
  const branch = run.head_branch || '-';
  const runUrl = run.html_url || '';

  return {
    webhookEnvKeys: [isPrRules ? 'DISCORD_WEBHOOK_FE_FEED' : 'DISCORD_WEBHOOK_CI_ALERT'],
    username: isPrRules ? '요리조리 PR 알림' : '요리조리 CI 장애 알림',
    embeds: [
      {
        title: `[${REPO_LABEL}] 워크플로 실패: ${workflowName || 'unknown'}`,
        url: runUrl || undefined,
        description: `${workflowName || '워크플로'} 실행이 실패했습니다.`,
        color: DISCORD_COLORS.RED,
        fields: [
          { name: '워크플로', value: workflowName || '-', inline: true },
          { name: '브랜치', value: `\`${branch}\``, inline: true },
          { name: '실행자', value: actor, inline: true },
          ...(runUrl
            ? [{ name: '실패 로그', value: `[실행 로그 확인](${runUrl})`, inline: false }]
            : []),
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function buildDiscordNotification(eventName, event) {
  switch (eventName) {
    case 'pull_request':
      return buildPullRequestNotification(event);
    case 'pull_request_review':
      return buildPullRequestReviewNotification(event);
    case 'push':
      return buildPushNotification(event);
    case 'workflow_run':
      return buildWorkflowRunNotification(event);
    default:
      return { skipReason: 'unsupported_event' };
  }
}

export async function runDiscordNotify({
  eventName = process.env.GITHUB_EVENT_NAME,
  event = {},
  env = process.env,
  fetchImpl = fetch,
  logger = console,
  timeoutMs = 15_000,
} = {}) {
  const notification = buildDiscordNotification(eventName, event);
  if (notification.skipReason) {
    return { status: 'skipped', reason: notification.skipReason };
  }

  const targetKeys = Array.isArray(notification.webhookEnvKeys)
    ? notification.webhookEnvKeys
    : notification.webhookEnvKey
      ? [notification.webhookEnvKey]
      : [];

  const targets = [];
  const seenUrls = new Set();
  for (const key of targetKeys) {
    const url = typeof env[key] === 'string' ? env[key].trim() : '';
    if (!url || seenUrls.has(url)) continue;
    seenUrls.add(url);
    targets.push({ key, url });
  }

  if (targets.length === 0) {
    return {
      status: 'failed_gracefully',
      reason: 'missing_webhook_url',
      webhookEnvKeys: targetKeys,
      webhookEnvKey: targetKeys[0],
    };
  }

  const results = [];
  for (const { key, url } of targets) {
    const result = await sendDiscordEmbed({
      webhookUrl: url,
      username: notification.username,
      embeds: notification.embeds,
      fetchImpl,
      timeoutMs,
      logger,
    });
    results.push({ webhookEnvKey: key, ...result });
  }

  const sentKeys = results.filter((r) => r.sent).map((r) => r.webhookEnvKey);
  if (sentKeys.length === 0) {
    return {
      status: 'failed_gracefully',
      reason: results[0]?.reason ?? 'send_failed',
      webhookEnvKeys: targetKeys,
      webhookEnvKey: targetKeys[0],
      results,
    };
  }

  return {
    status: 'sent',
    webhookEnvKeys: sentKeys,
    webhookEnvKey: sentKeys[0],
    results,
  };
}

const isDirectRun =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const secrets = [
    process.env.DISCORD_WEBHOOK_PR_REVIEW,
    process.env.DISCORD_WEBHOOK_CI_ALERT,
    process.env.DISCORD_WEBHOOK_FE_FEED,
    process.env.GITHUB_TOKEN,
  ].filter(Boolean);

  try {
    const eventPath = process.env.GITHUB_EVENT_PATH;
    let event = {};
    if (eventPath && fs.existsSync(eventPath)) {
      event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
    }
    await runDiscordNotify({
      eventName: process.env.GITHUB_EVENT_NAME,
      event,
      env: process.env,
    });
  } catch (error) {
    const rawMessage = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.warn(
      `[discord-notify] 처리 중 오류가 발생해 건너뜁니다: ${redactSecrets(rawMessage, secrets)}`,
    );
  }
}
