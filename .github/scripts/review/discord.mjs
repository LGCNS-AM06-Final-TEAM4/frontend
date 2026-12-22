import { DEFAULT_MODELS, redactSecrets, sanitizeOutputText } from './shared.mjs';

export const DISCORD_COLORS = {
  RED: 0xed4245,
  YELLOW: 0xfee75c,
  GREEN: 0x57f287,
  BLUE: 0x5865f2,
  PURPLE: 0x9b59b6,
  ORANGE: 0xe67e22,
};

const ALLOWED_DISCORD_HOSTS = new Set(['discord.com', 'discordapp.com']);
const WEBHOOK_PATH_REGEX = /^\/api\/webhooks\/([A-Za-z0-9_-]+)\/([A-Za-z0-9._-]+)\/?$/;
const DEFAULT_TIMEOUT_MS = 15_000;

const MAX_USERNAME_LEN = 80;
const MAX_TITLE_LEN = 256;
const MAX_DESCRIPTION_LEN = 4096;
const MAX_FIELD_NAME_LEN = 256;
const MAX_FIELD_VALUE_LEN = 1024;
const MAX_FOOTER_LEN = 2048;
const MAX_EMBEDS = 10;
const MAX_FIELDS = 25;
const MAX_REVIEW_SUMMARY_LEN = 300;
const MAX_TOP_FINDINGS = 3;

const SEVERITY_ORDER = { Critical: 0, Major: 1, Minor: 2 };

export function isValidDiscordWebhookUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (!ALLOWED_DISCORD_HOSTS.has(parsed.hostname)) return false;
  if (parsed.port || parsed.username || parsed.password) return false;
  return WEBHOOK_PATH_REGEX.test(parsed.pathname);
}

function extractWebhookSecrets(rawUrl) {
  const secrets = [];
  if (typeof rawUrl !== 'string') return secrets;
  const trimmed = rawUrl.trim();
  if (!trimmed) return secrets;
  secrets.push(trimmed);

  try {
    const parsed = new URL(trimmed);
    const match = WEBHOOK_PATH_REGEX.exec(parsed.pathname);
    if (match?.[2]) {
      secrets.push(match[2]);
    }
  } catch {
    // URL parsing failed; raw string redaction still protects it.
  }
  return secrets;
}

export function truncateText(text, maxLen, models = DEFAULT_MODELS) {
  const cleaned = sanitizeOutputText(text, models);
  if (!cleaned || cleaned.length <= maxLen) return cleaned;
  if (maxLen <= 3) return cleaned.slice(0, maxLen);
  return `${cleaned.slice(0, maxLen - 3).trimEnd()}...`;
}

function sanitizeSafeUrl(url) {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeDiscordEmbed(embed, models = DEFAULT_MODELS) {
  if (!embed || typeof embed !== 'object') return null;

  const result = {};

  if (embed.title != null) {
    const title = truncateText(embed.title, MAX_TITLE_LEN, models);
    if (title) result.title = title;
  }

  if (embed.description != null) {
    const description = truncateText(embed.description, MAX_DESCRIPTION_LEN, models);
    if (description) result.description = description;
  }

  const safeUrl = sanitizeSafeUrl(embed.url);
  if (safeUrl) {
    result.url = safeUrl;
  }

  if (typeof embed.color === 'number' && Number.isInteger(embed.color) && embed.color >= 0) {
    result.color = embed.color;
  }

  if (Array.isArray(embed.fields) && embed.fields.length > 0) {
    const fields = [];
    for (const field of embed.fields) {
      if (fields.length >= MAX_FIELDS) break;
      if (!field || typeof field !== 'object') continue;
      const name = truncateText(field.name, MAX_FIELD_NAME_LEN, models);
      if (!name) continue;
      const value = truncateText(field.value, MAX_FIELD_VALUE_LEN, models) || '-';
      fields.push({ name, value, inline: Boolean(field.inline) });
    }
    if (fields.length > 0) {
      result.fields = fields;
    }
  }

  if (embed.footer && typeof embed.footer === 'object' && embed.footer.text != null) {
    const text = truncateText(embed.footer.text, MAX_FOOTER_LEN, models);
    if (text) result.footer = { text };
  }

  if (typeof embed.timestamp === 'string' && embed.timestamp.trim()) {
    result.timestamp = embed.timestamp.trim();
  }

  if (!result.title && !result.description && !result.fields) {
    return null;
  }

  return result;
}

export async function sendDiscordEmbed({
  webhookUrl,
  username = '요리조리 알림',
  embeds = [],
  fetchImpl = fetch,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  logger = console,
  models = DEFAULT_MODELS,
} = {}) {
  const trimmedUrl = typeof webhookUrl === 'string' ? webhookUrl.trim() : '';
  if (!trimmedUrl) {
    return { sent: false, reason: 'missing_webhook_url' };
  }

  const secrets = extractWebhookSecrets(trimmedUrl);

  if (!isValidDiscordWebhookUrl(trimmedUrl)) {
    logger.warn(
      redactSecrets('[discord] 유효하지 않은 Discord 웹훅 URL이어서 전송을 건너뜁니다.', secrets),
    );
    return { sent: false, reason: 'invalid_webhook_url' };
  }

  const sanitizedEmbeds = (Array.isArray(embeds) ? embeds : [])
    .map((embed) => sanitizeDiscordEmbed(embed, models))
    .filter(Boolean)
    .slice(0, MAX_EMBEDS);

  if (sanitizedEmbeds.length === 0) {
    return { sent: false, reason: 'empty_embeds' };
  }

  const sanitizedUsername = truncateText(username, MAX_USERNAME_LEN, models) || '요리조리 알림';

  try {
    const response = await fetchImpl(trimmedUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: sanitizedUsername,
        allowed_mentions: { parse: [] },
        embeds: sanitizedEmbeds,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      logger.warn(redactSecrets(`[discord] 웹훅 전송 실패: HTTP ${response.status}`, secrets));
      return { sent: false, reason: `http_${response.status}`, status: response.status };
    }

    return { sent: true, status: response.status };
  } catch (error) {
    const rawMessage = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    const safeMessage = redactSecrets(rawMessage, secrets);
    logger.warn(`[discord] 웹훅 전송 중 오류가 발생해 건너뜁니다: ${safeMessage}`);
    return { sent: false, reason: 'network_error' };
  }
}

function summarizeTwoSentences(text, maxLen, models = DEFAULT_MODELS) {
  const cleaned = sanitizeOutputText(text, models).replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) ?? [cleaned];
  const short = sentences
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join(' ');
  return truncateText(short || cleaned, maxLen, models);
}

function resolveReviewColor({ verdict, criticalCount, majorCount }) {
  if (verdict === '필수 수정 필요' || criticalCount >= 1) {
    return DISCORD_COLORS.RED;
  }
  if (verdict === '수정 후 머지 권장' || majorCount >= 1) {
    return DISCORD_COLORS.YELLOW;
  }
  return verdict === null ? DISCORD_COLORS.ORANGE : DISCORD_COLORS.GREEN;
}

function formatBadgePrefix(repoLabel, serviceBadges = []) {
  const badges = [repoLabel, ...(Array.isArray(serviceBadges) ? serviceBadges : [])]
    .map((b) => String(b ?? '').trim())
    .filter(Boolean);
  return badges.map((b) => `[${b}]`).join(' ');
}

export function buildReviewDiscordPayload({
  repoLabel = 'FE',
  serviceBadges = [],
  prNumber,
  prTitle = '',
  prUrl = '',
  author = '',
  score = null,
  risk = '',
  verdict = '',
  reviewedFileCount = 0,
  findings = [],
  summary = '',
  models = DEFAULT_MODELS,
} = {}) {
  const findingList = Array.isArray(findings) ? findings : [];
  const criticalCount = findingList.filter((f) => f?.severity === 'Critical').length;
  const majorCount = findingList.filter((f) => f?.severity === 'Major').length;
  const color = resolveReviewColor({ verdict, criticalCount, majorCount });

  const prefix = formatBadgePrefix(repoLabel, serviceBadges);
  const title = `${prefix ? `${prefix} ` : ''}PR #${prNumber} 코드 리뷰 완료`;

  const cleanPrTitle = sanitizeOutputText(prTitle, models);
  const cleanSummary = summarizeTwoSentences(summary, MAX_REVIEW_SUMMARY_LEN, models);
  const descriptionParts = [];
  if (cleanPrTitle) descriptionParts.push(`**${cleanPrTitle}**`);
  if (cleanSummary) descriptionParts.push(cleanSummary);
  const description = descriptionParts.join('\n\n');

  const scoreText =
    typeof score === 'number' && Number.isFinite(score)
      ? `${Math.min(10, Math.max(1, Math.round(score)))}/10`
      : '-';

  const fields = [
    { name: '품질 점수', value: scoreText, inline: true },
    { name: '위험도', value: risk || '-', inline: true },
    { name: '판정', value: verdict || '-', inline: true },
    { name: '지적 사항', value: `Critical ${criticalCount}, Major ${majorCount}`, inline: true },
    { name: '작성자', value: author || '-', inline: true },
    { name: '검토 파일', value: `${reviewedFileCount}개`, inline: true },
  ];

  if (findingList.length > 0) {
    const sorted = [...findingList].sort(
      (a, b) => (SEVERITY_ORDER[a?.severity] ?? 9) - (SEVERITY_ORDER[b?.severity] ?? 9),
    );
    const topLines = sorted.slice(0, MAX_TOP_FINDINGS).map((item) => {
      const severity = item?.severity || 'Info';
      const itemTitle = sanitizeOutputText(item?.title || '(제목 없음)', models);
      return `- **[${severity}]** ${itemTitle}`;
    });
    if (sorted.length > MAX_TOP_FINDINGS) {
      topLines.push(`외 ${sorted.length - MAX_TOP_FINDINGS}건`);
    }
    fields.push({ name: '주요 지적', value: topLines.join('\n'), inline: false });
  }

  const embed = sanitizeDiscordEmbed(
    {
      title,
      url: prUrl,
      description,
      color,
      fields,
      timestamp: new Date().toISOString(),
    },
    models,
  );

  return {
    username: '요리조리 코드 리뷰',
    embeds: embed ? [embed] : [],
  };
}

export async function notifyDiscordReview({
  env = process.env,
  fetchImpl = fetch,
  logger = console,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  ...reviewMeta
} = {}) {
  const models = reviewMeta.models ?? DEFAULT_MODELS;
  const payload = buildReviewDiscordPayload(reviewMeta);

  const reviewWebhookUrl =
    env.DISCORD_WEBHOOK_FE_FEED?.trim() || env.DISCORD_WEBHOOK_PR_REVIEW?.trim() || '';

  const reviewResult = await sendDiscordEmbed({
    webhookUrl: reviewWebhookUrl,
    username: payload.username,
    embeds: payload.embeds,
    fetchImpl,
    timeoutMs,
    logger,
    models,
  });

  const findingList = Array.isArray(reviewMeta.findings) ? reviewMeta.findings : [];
  const hasCritical = findingList.some((f) => f?.severity === 'Critical');
  const isUrgent = reviewMeta.verdict === '필수 수정 필요' || hasCritical;

  if (!isUrgent) {
    return { review: reviewResult, alert: { sent: false, reason: 'not_urgent' } };
  }

  const baseEmbed = payload.embeds[0];
  const prefix = formatBadgePrefix(reviewMeta.repoLabel ?? 'FE', reviewMeta.serviceBadges ?? []);
  const urgentEmbed = baseEmbed
    ? {
        ...baseEmbed,
        title: `[긴급] ${prefix ? `${prefix} ` : ''}PR #${reviewMeta.prNumber} 필수 수정 필요`,
        color: DISCORD_COLORS.RED,
      }
    : null;

  const alertResult = await sendDiscordEmbed({
    webhookUrl: env.DISCORD_WEBHOOK_CI_ALERT,
    username: '요리조리 긴급 알림',
    embeds: urgentEmbed ? [urgentEmbed] : [],
    fetchImpl,
    timeoutMs,
    logger,
    models,
  });

  return { review: reviewResult, alert: alertResult };
}

export function buildReviewFailureDiscordPayload({
  repoLabel = 'FE',
  prNumber,
  prTitle = '',
  prUrl = '',
  reason = 'all_models_failed',
  failureSummary = '',
  models = DEFAULT_MODELS,
} = {}) {
  const prefix = formatBadgePrefix(repoLabel);
  const title = `${prefix ? `${prefix} ` : ''}PR #${prNumber} 코드 리뷰 실패`;

  const cleanPrTitle = sanitizeOutputText(prTitle, models);
  const descriptionParts = [];
  if (cleanPrTitle) descriptionParts.push(`**${cleanPrTitle}**`);
  descriptionParts.push(
    '코드 리뷰를 등록하지 못했습니다. 머지는 막지 않으며, PR에 `/review` 댓글을 남기면 다시 검토합니다.',
  );

  const fields = [
    { name: 'PR', value: `#${prNumber}`, inline: true },
    { name: '실패 코드', value: reason || 'all_models_failed', inline: true },
  ];

  const cleanFailureSummary = truncateText(failureSummary, MAX_FIELD_VALUE_LEN, models);
  if (cleanFailureSummary) {
    fields.push({ name: '실패 사유', value: cleanFailureSummary, inline: false });
  }

  const embed = sanitizeDiscordEmbed(
    {
      title,
      url: prUrl,
      description: descriptionParts.join('\n\n'),
      color: DISCORD_COLORS.RED,
      fields,
      timestamp: new Date().toISOString(),
    },
    models,
  );

  return {
    username: '요리조리 CI 장애 알림',
    embeds: embed ? [embed] : [],
  };
}

export async function notifyDiscordReviewFailure({
  env = process.env,
  fetchImpl = fetch,
  logger = console,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  ...failureMeta
} = {}) {
  const models = failureMeta.models ?? DEFAULT_MODELS;
  const payload = buildReviewFailureDiscordPayload(failureMeta);
  return sendDiscordEmbed({
    webhookUrl: env.DISCORD_WEBHOOK_CI_ALERT,
    username: payload.username,
    embeds: payload.embeds,
    fetchImpl,
    timeoutMs,
    logger,
    models,
  });
}
