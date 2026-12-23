import { createCallBudget } from './core.mjs';

export const DEFAULT_ORCAROUTER_MODELS = ['deepseek/deepseek-v4.1-flash-1214-free'];

export const DEFAULT_MODELS = [
  'z-ai/glm-5.3:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'google/gemma-4-31b-it:free',
];

export const ORCAROUTER_URL = 'https://api.orcarouter.ai/v1/chat/completions';
export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const GITHUB_API_BASE = 'https://api.github.com';
export const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';

export const REVIEW_MARKER = '<!-- yorijori-code-review -->';
export const REVIEW_MARKER_PREFIX = '<!-- yorijori-code-review';
export const REPLY_MARKER = '<!-- yorijori-review-reply -->';
export const REVIEW_HEADER = '### 요리조리 코드 리뷰';

export const MAX_DIFF_CHARS = 100_000;
export const COMPACT_DIFF_CHARS = 35_000;
export const MAX_SUGGESTION_LINES = 10;
export const REQUEST_TIMEOUT_MS = 150_000;
export const GLOBAL_DEADLINE_MS = 480_000;

export const ALLOWED_RISKS = new Set(['낮음', '보통', '높음']);
export const ALLOWED_VERDICTS = new Set(['머지 가능', '수정 후 머지 권장', '필수 수정 필요']);

const MAX_GITHUB_PAGES = 30;
const GITHUB_TIMEOUT_MS = 30_000;
const FREE_MODEL_EXACT_ALLOWLIST = new Set(['orcarouter/free', 'openrouter/free']);
const REVIEW_MARKER_REGEX = /^<!--\s*yorijori-code-review(?:\s+sha:([0-9a-fA-F]{7,40}))?\s*-->/;
const AI_TRAILER_REGEX = new RegExp(['co', 'authored', 'by'].join('-'), 'gi');
const AI_GENERATED_REGEX = new RegExp(['generated', 'with'].join('\\s+'), 'gi');

export function escapeRegExp(value) {
  return String(value ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizePath(filePath) {
  return String(filePath ?? '')
    .trim()
    .replace(/^(?:\.\/|b\/)/, '');
}

export function escapeUntrustedTag(value) {
  return String(value ?? '').replace(/<(\s*\/?\s*untrusted_pr_data\b[^>]*)>/gi, '&lt;$1&gt;');
}

export function escapeHtmlAngles(value) {
  return String(value ?? '')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function redactSecrets(text, secrets = []) {
  let result = String(text ?? '');
  for (const secret of secrets) {
    if (secret && secret.length >= 4) {
      result = result.replaceAll(secret, '[REDACTED]');
    }
  }
  return result;
}

export function isFreeModelId(modelId) {
  if (typeof modelId !== 'string') return false;
  const normalized = modelId.trim().toLowerCase();
  if (!normalized || /\s/.test(normalized) || normalized.includes('//')) return false;
  if (FREE_MODEL_EXACT_ALLOWLIST.has(normalized)) {
    return true;
  }
  return /^(?:[^/\s]+\/)*[^/\s:-][^/\s]*(?:-free|:free)$/.test(normalized);
}

export function filterFreeModels(models, logger = console) {
  const allowed = [];
  for (const rawModel of models ?? []) {
    const model = typeof rawModel === 'string' ? rawModel.trim() : '';
    if (!model) continue;
    if (isFreeModelId(model)) {
      allowed.push(model);
    } else {
      logger.warn(
        `[code-review] 유료 또는 미허용 모델 ID를 과금 방지 가드로 제외했습니다: ${model}`,
      );
    }
  }
  return allowed;
}

export function parseModels(rawValue, defaultModels = DEFAULT_MODELS) {
  if (typeof rawValue !== 'string' || !rawValue.trim()) {
    return [...defaultModels];
  }
  const models = rawValue
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return models.length > 0 ? models : [...defaultModels];
}

export function resolveFreeProviderModels(rawValue, defaultModels, logger = console) {
  const parsed = parseModels(rawValue, defaultModels);
  const filtered = filterFreeModels(parsed, logger);
  if (filtered.length > 0) {
    return filtered;
  }
  logger.warn('[code-review] 허용된 무료 모델이 없어 기본 무료 모델 목록으로 대체합니다.');
  return filterFreeModels(defaultModels, logger);
}

export function resolveProviders(env = process.env, logger = console) {
  const orcaRouterApiKey = env.ORCAROUTER_API_KEY?.trim() ?? '';
  const openRouterApiKey = env.OPENROUTER_API_KEY?.trim() ?? '';
  const allowFallbackProvider = String(env.ALLOW_FALLBACK_PROVIDER ?? '').trim() === 'true';

  const providers = [];
  if (orcaRouterApiKey) {
    providers.push({
      name: 'orcarouter',
      url: ORCAROUTER_URL,
      apiKey: orcaRouterApiKey,
      models: resolveFreeProviderModels(env.ORCAROUTER_MODELS, DEFAULT_ORCAROUTER_MODELS, logger),
      allowCompactRetry: true,
    });
    if (openRouterApiKey && allowFallbackProvider) {
      providers.push({
        name: 'openrouter',
        url: OPENROUTER_URL,
        apiKey: openRouterApiKey,
        models: resolveFreeProviderModels(env.REVIEW_MODELS, DEFAULT_MODELS, logger),
        allowCompactRetry: true,
      });
    }
  } else if (openRouterApiKey) {
    if (allowFallbackProvider) {
      providers.push({
        name: 'openrouter',
        url: OPENROUTER_URL,
        apiKey: openRouterApiKey,
        models: resolveFreeProviderModels(env.REVIEW_MODELS, DEFAULT_MODELS, logger),
        allowCompactRetry: true,
      });
    } else {
      logger.warn(
        '[code-review] ORCAROUTER_API_KEY가 비어 있고 ALLOW_FALLBACK_PROVIDER=true가 설정되지 않아 OpenRouter 폴백을 차단했습니다.',
      );
    }
  }

  return providers;
}

export function createDeadline(deadlineMs = GLOBAL_DEADLINE_MS, nowImpl = Date.now) {
  const endsAt = nowImpl() + Math.max(0, deadlineMs);
  return {
    deadlineMs,
    remainingMs() {
      return Math.max(0, endsAt - nowImpl());
    },
    isExpired() {
      return endsAt - nowImpl() <= 0;
    },
    capTimeout(requestedMs = REQUEST_TIMEOUT_MS) {
      const remaining = Math.max(0, endsAt - nowImpl());
      if (remaining <= 0) return 0;
      return Math.min(requestedMs, remaining);
    },
  };
}

function buildModelMaskTokens(models) {
  const tokens = new Set(['deepseek', 'glm-5.3', 'nemotron', 'gemma']);
  for (const model of [...DEFAULT_ORCAROUTER_MODELS, ...DEFAULT_MODELS, ...models]) {
    if (typeof model !== 'string' || !model.trim()) continue;
    const trimmed = model.trim();
    if (trimmed.includes('/') || trimmed.includes(':') || /[-\d.]/.test(trimmed)) {
      tokens.add(trimmed);
    }
    const withoutProvider = trimmed.includes('/') ? trimmed.split('/').slice(1).join('/') : trimmed;
    if (withoutProvider.includes(':') || /[-\d.]/.test(withoutProvider)) {
      tokens.add(withoutProvider);
    }
    const withoutTag = withoutProvider.replace(/(?::free|-free)$/i, '').split(':')[0];
    if (withoutTag && /[-\d.]/.test(withoutTag)) {
      tokens.add(withoutTag);
    }
  }
  return [...tokens].filter((t) => t.length >= 4).sort((a, b) => b.length - a.length);
}

export function stripForbiddenTokens(text, models = DEFAULT_MODELS) {
  let cleaned = String(text ?? '');
  cleaned = cleaned.replace(/\u2014/g, ' - ');
  cleaned = cleaned.replace(/\u{1F916}/gu, '');
  cleaned = cleaned.replace(AI_TRAILER_REGEX, '');
  cleaned = cleaned.replace(AI_GENERATED_REGEX, '');

  const modelTokens = buildModelMaskTokens(models);
  for (const token of modelTokens) {
    cleaned = cleaned.replace(new RegExp(escapeRegExp(token), 'gi'), '');
  }
  return cleaned;
}

export function normalizeCodeWhitespace(code) {
  return String(code ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\n+$/, '');
}

export function sanitizeCodeText(code, models = DEFAULT_MODELS) {
  return normalizeCodeWhitespace(stripForbiddenTokens(code, models));
}

export function sanitizeOutputText(text, models = DEFAULT_MODELS) {
  const cleaned = stripForbiddenTokens(text, models);
  const lines = cleaned.split('\n');
  let inSuggestionFence = null;

  return lines
    .map((line) => {
      const trimmedLine = line.trim();
      if (inSuggestionFence) {
        if (trimmedLine === inSuggestionFence) {
          inSuggestionFence = null;
        }
        return line.trimEnd();
      }

      const openMatch = /^(`{3,})suggestion\s*$/.exec(trimmedLine);
      if (openMatch) {
        inSuggestionFence = openMatch[1];
        return line.trimEnd();
      }

      return line
        .replace(/^([ \t]*)(.*)$/, (_m, indent, rest) => indent + rest.replace(/[ \t]{2,}/g, ' '))
        .trimEnd();
    })
    .join('\n')
    .trim();
}

export function extractJsonFromText(text) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('Empty model response');
  }

  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    // Fallback to fenced block or brace slice extraction below.
  }

  const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
  let match;
  while ((match = fenceRegex.exec(trimmed)) !== null) {
    const candidate = match[1].trim();
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
      // Try next code fence block.
    }
  }

  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
  }

  throw new Error('No valid JSON object found in model response');
}

export function extractMessageContent(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        typeof part === 'string' ? part : typeof part?.text === 'string' ? part.text : '',
      )
      .join('\n');
  }
  return '';
}

export const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function parseRetryAfterSeconds(headerValue) {
  if (typeof headerValue !== 'string') return null;
  const trimmed = headerValue.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const seconds = Number(trimmed);
  return seconds >= 1 && seconds <= 5 ? seconds : null;
}

function isPromptLengthError(status, errorBody = '') {
  if (status === 429) return false;
  if (status === 400 || status === 413) return true;
  const text = String(errorBody ?? '');
  if (/(?:prompt|context|length|too\s+large)/i.test(text)) {
    return true;
  }
  return /limit/i.test(text) && !/rate[\s_-]*limit/i.test(text);
}

export async function callLlmJson({
  providers = [],
  systemPrompt,
  userPrompt,
  compactUserPrompt,
  getCompactUserPrompt,
  validateResult = (parsed) => parsed,
  fetchImpl = fetch,
  sleepImpl = defaultSleep,
  timeoutMs = REQUEST_TIMEOUT_MS,
  deadline = null,
  temperature = 0.2,
  logger = console,
  logTag = 'code-review',
  failures = null,
  budget = createCallBudget(),
}) {
  const secrets = providers.map((provider) => provider?.apiKey).filter(Boolean);
  const recordFailure = (providerName, model, reason, kind = 'other') => {
    if (Array.isArray(failures)) {
      failures.push({
        provider: providerName,
        model,
        reason: redactSecrets(reason, secrets),
        kind,
      });
    }
  };
  let cachedCompactPrompt;
  const resolveCompactPrompt = () => {
    if (cachedCompactPrompt !== undefined) return cachedCompactPrompt;
    if (typeof getCompactUserPrompt === 'function') {
      cachedCompactPrompt = String(getCompactUserPrompt() ?? '');
    } else if (typeof compactUserPrompt === 'string') {
      cachedCompactPrompt = compactUserPrompt;
    } else {
      cachedCompactPrompt = '';
    }
    return cachedCompactPrompt;
  };

  for (const provider of providers) {
    const providerName = provider?.name ?? 'provider';
    const providerUrl = provider?.url;
    const apiKey = provider?.apiKey?.trim() ?? '';
    if (!providerUrl || !apiKey) continue;

    const freeModels = filterFreeModels(provider.models ?? [], logger);
    for (const model of freeModels) {
      let activePrompt = userPrompt;
      let usedCompactDiff = false;
      const mayRetry = budget.trackRetries();

      while (true) {
        const effectiveTimeout = deadline ? deadline.capTimeout(timeoutMs) : timeoutMs;
        if (effectiveTimeout <= 0) {
          logger.warn(`[${logTag}] 전역 실행 예산을 초과하여 추가 모델 호출을 중단합니다.`);
          recordFailure(providerName, model, '전역 실행 예산 초과');
          return null;
        }

        if (!budget.take()) {
          recordFailure(providerName, model, 'PR당 호출 상한 도달');
          return null;
        }

        let outputCut = false;
        try {
          const response = await fetchImpl(providerUrl, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
              'X-Title': 'Yorijori PR Review',
            },
            body: JSON.stringify({
              model,
              temperature,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: activePrompt },
              ],
            }),
            signal: AbortSignal.timeout(effectiveTimeout),
          });

          if (!response.ok) {
            if (response.status === 429) {
              const retryAfter = parseRetryAfterSeconds(response.headers?.get?.('retry-after'));
              const canWait =
                retryAfter != null && (!deadline || deadline.remainingMs() > retryAfter * 1000);
              if (canWait && mayRetry('rate_limit')) {
                logger.warn(
                  `[${logTag}] 429 응답으로 ${retryAfter}초 대기 후 재시도합니다 (${providerName}/${model})`,
                );
                await sleepImpl(retryAfter * 1000);
                continue;
              }
              logger.warn(`[${logTag}] 모델 호출 실패 (${providerName}/${model}): HTTP 429`);
              recordFailure(providerName, model, 'HTTP 429');
              break;
            }

            let errorBody = '';
            try {
              errorBody = await response.text();
            } catch {
              errorBody = '';
            }

            if (
              provider.allowCompactRetry !== false &&
              isPromptLengthError(response.status, errorBody)
            ) {
              const nextCompactPrompt = resolveCompactPrompt();
              if (
                nextCompactPrompt &&
                nextCompactPrompt.trim() &&
                nextCompactPrompt !== activePrompt &&
                mayRetry('compact')
              ) {
                activePrompt = nextCompactPrompt;
                usedCompactDiff = true;
                logger.warn(
                  `[${logTag}] 프롬프트 길이 초과 감지(HTTP ${response.status}), diff를 축약해 1회 재시도합니다 (${providerName}/${model}): ${redactSecrets(errorBody, secrets).slice(0, 200)}`,
                );
                continue;
              }
            }

            logger.warn(
              `[${logTag}] 모델 호출 실패 (${providerName}/${model}): HTTP ${response.status}`,
            );
            recordFailure(
              providerName,
              model,
              `HTTP ${response.status}`,
              isPromptLengthError(response.status, errorBody) ? 'length' : 'other',
            );
            break;
          }

          const data = await response.json();
          outputCut = data?.choices?.[0]?.finish_reason === 'length';
          const content = extractMessageContent(data);
          if (!content.trim()) {
            logger.warn(`[${logTag}] 모델 빈 응답 (${providerName}/${model})`);
            recordFailure(providerName, model, '빈 응답', outputCut ? 'length' : 'other');
            break;
          }

          const parsed = extractJsonFromText(content);
          const result = validateResult(parsed);
          logger.log(`[${logTag}] 모델 응답 성공 (provider: ${providerName}, model: ${model})`);
          return { data: result, model, provider: providerName, usedCompactDiff };
        } catch (error) {
          const message = redactSecrets(
            error instanceof Error ? `${error.name}: ${error.message}` : String(error),
            secrets,
          );
          logger.warn(`[${logTag}] 모델 처리 실패 (${providerName}/${model}): ${message}`);
          recordFailure(
            providerName,
            model,
            message,
            error?.name === 'TimeoutError' ? 'timeout' : outputCut ? 'length' : 'other',
          );
          break;
        }
      }
    }
  }

  logger.warn(`[${logTag}] 모든 모델 호출에 실패했습니다.`);
  return null;
}

export function buildGitHubHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'yorijori-code-review',
    'Content-Type': 'application/json',
  };
}

export async function githubRequest(
  url,
  { token, method = 'GET', body, fetchImpl = fetch, timeoutMs = GITHUB_TIMEOUT_MS },
) {
  return fetchImpl(url, {
    method,
    headers: buildGitHubHeaders(token),
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(timeoutMs),
  });
}

function getNextLink(linkHeader) {
  if (!linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const match = /<([^>]+)>;\s*rel="next"/.exec(part);
    if (match) return match[1];
  }
  return null;
}

export async function fetchGitHubPages(initialUrl, { token, fetchImpl = fetch }) {
  const results = [];
  let nextUrl = initialUrl;

  for (let page = 1; page <= MAX_GITHUB_PAGES && nextUrl; page += 1) {
    const response = await githubRequest(nextUrl, { token, fetchImpl });
    if (!response.ok) {
      throw new Error(`GitHub API ${response.status} on ${nextUrl}`);
    }
    const items = await response.json();
    if (!Array.isArray(items) || items.length === 0) break;
    results.push(...items);

    const linkHeader = response.headers?.get?.('link');
    if (linkHeader) {
      nextUrl = getNextLink(linkHeader);
    } else if (items.length === 100) {
      const parsedUrl = new URL(initialUrl);
      parsedUrl.searchParams.set('page', String(page + 1));
      nextUrl = parsedUrl.toString();
    } else {
      nextUrl = null;
    }
  }

  return results;
}

export async function githubGraphql(query, variables, { token, fetchImpl = fetch }) {
  const response = await githubRequest(GITHUB_GRAPHQL_URL, {
    token,
    method: 'POST',
    body: { query, variables },
    fetchImpl,
  });
  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }
  const payload = await response.json();
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    throw new Error(`GitHub GraphQL error: ${payload.errors[0]?.message ?? 'unknown'}`);
  }
  return payload?.data ?? null;
}

export async function addGitHubReaction(reactionsUrl, content, { token, fetchImpl = fetch }) {
  try {
    const response = await githubRequest(reactionsUrl, {
      token,
      method: 'POST',
      body: { content },
      fetchImpl,
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function hasReviewMarker(body) {
  return REVIEW_MARKER_REGEX.test(String(body ?? '').trimStart());
}

export function parseReviewMarkerSha(body) {
  const match = REVIEW_MARKER_REGEX.exec(String(body ?? '').trimStart());
  return match?.[1] ?? null;
}

export function formatReviewMarker(headSha) {
  const sha = typeof headSha === 'string' ? headSha.trim() : '';
  if (/^[0-9a-fA-F]{7,40}$/.test(sha)) {
    return `<!-- yorijori-code-review sha:${sha} -->`;
  }
  return REVIEW_MARKER;
}
