import fs from 'node:fs';
import path from 'node:path';
import { GITHUB_API_BASE, githubRequest, sanitizeOutputText } from './shared.mjs';
import { softenText } from './text.mjs';

export const MEMORY_LABEL = 'review-memory';
export const MEMORY_ISSUE_TITLE = '[리뷰 봇 학습 메모리] 팀 의도·제외 규칙';
export const MAX_MEMORY_ITEMS = 40;
export const MAX_GUIDELINES_CHARS = 6_000;

const ENTRY_REGEX = /^-\s+\[(L-\d{3,})\]\s+\[([^\]]+)\]\s+(.+?)(?:\s+\(출처:\s*(.+?)\))?\s*$/;

const CRITICAL_SECURITY_PATTERNS = [
  {
    regex:
      /(?:시크릿|비밀키|비밀\s*값|토큰\s*평문|평문\s*토큰|api[\s_-]?key|secret[\s_-]?key|access[\s_-]?token|private[\s_-]?key|credential|password\s*하드코딩|하드코딩.*(?:키|토큰|시크릿|비밀번호))/i,
    reason: '시크릿·토큰 평문 노출 보안 검사',
  },
  {
    regex: /(?:dangerouslysetinnerhtml|\bxss\b|innerhtml|스크립트\s*주입|크로스\s*사이트)/i,
    reason: 'XSS 및 스크립트 주입 보안 검사',
  },
  {
    regex: /(?:sql\s*(?:인젝션|injection)|\bsqli\b)/i,
    reason: 'SQL 인젝션 보안 검사',
  },
  {
    regex:
      /(?:localstorage|sessionstorage)[^\n]{0,60}(?:토큰|token|인증|auth|jwt|세션|비밀|키)|(?:토큰|token|인증|auth|jwt)[^\n]{0,60}(?:localstorage|sessionstorage)/i,
    reason: '브라우저 스토리지(localStorage/sessionStorage) 토큰·인증 저장 보안 검사',
  },
  {
    regex:
      /(?:인증\s*우회|권한\s*우회|인가\s*(?:체크|검증)\s*(?:누락|생략|제외|무시)|권한\s*(?:체크|검증)\s*(?:누락|생략|제외|무시)|auth(?:entication|orization)?\s*bypass|missing\s*auth(?:z|orization)?|csrf\s*무시)/i,
    reason: '인증·인가 및 권한 검증 보안 검사',
  },
];

export function isCriticalSecurityRule(text) {
  const normalized = String(text ?? '').trim();
  for (const { regex, reason } of CRITICAL_SECURITY_PATTERNS) {
    if (regex.test(normalized)) {
      return { blocked: true, reason };
    }
  }
  return { blocked: false, reason: '' };
}

export function readStaticGuidelines(repoRoot = process.cwd()) {
  try {
    const filePath = path.resolve(repoRoot, '.github', 'review-guidelines.md');
    if (!fs.existsSync(filePath)) return '';
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return '';
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n?/g, '\n').trim();
    if (!raw) return '';
    return raw.length > MAX_GUIDELINES_CHARS
      ? `${raw.slice(0, MAX_GUIDELINES_CHARS)}\n... (가이드라인 상한 도달)`
      : raw;
  } catch {
    return '';
  }
}

export function parseMemoryEntries(issueBody = '') {
  const entries = [];
  const lines = String(issueBody ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n');
  for (const line of lines) {
    const match = ENTRY_REGEX.exec(line.trim());
    if (!match) continue;
    entries.push({
      id: match[1].toUpperCase(),
      scope: match[2].replace(/\u200b/g, '').trim(),
      rule: match[3].replace(/\u200b/g, '').trim(),
      source: match[4]?.trim() ?? '',
    });
  }
  return entries;
}

export function formatMemoryEntry(entry) {
  const sourcePart = entry.source ? ` (출처: ${entry.source})` : '';
  return `- [${entry.id}] [${softenText(entry.scope)}] ${softenText(entry.rule)}${sourcePart}`;
}

export function renderMemoryIssueBody(entries = []) {
  const lines = [
    '이 이슈는 PR 코드 리뷰의 팀 의도 및 반복 지적 제외 규칙을 저장하는 전용 메모리입니다.',
    '열린 이슈 목록을 어지럽히지 않도록 닫힘 상태를 유지합니다.',
    '규칙 추가: PR 댓글 `/learn <규칙>` 또는 리뷰 스레드 답글 / 취소: `/forget L-001`',
    '',
    '### 저장된 규칙',
  ];

  if (entries.length === 0) {
    lines.push('', '(저장된 규칙이 없습니다.)');
  } else {
    lines.push('', ...entries.map(formatMemoryEntry));
  }

  return lines.join('\n');
}

function normalizeRuleCompareKey(scope, rule) {
  return `${String(scope ?? 'general')
    .trim()
    .toLowerCase()}::${String(rule ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()}`;
}

function getNextLearningId(entries) {
  let maxNum = 0;
  for (const entry of entries) {
    const match = /^L-(\d+)$/i.exec(entry.id);
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `L-${String(maxNum + 1).padStart(3, '0')}`;
}

export function normalizeLearningId(rawId) {
  const match = /^L-(\d+)$/i.exec(String(rawId ?? '').trim());
  if (!match) return '';
  return `L-${String(Number(match[1])).padStart(3, '0')}`;
}

export async function findMemoryIssue({ repository, token, fetchImpl = fetch }) {
  const url = `${GITHUB_API_BASE}/repos/${repository}/issues?state=all&labels=${encodeURIComponent(MEMORY_LABEL)}&per_page=10`;
  const response = await githubRequest(url, { token, fetchImpl });
  if (!response.ok) {
    throw new Error(`Memory issue lookup HTTP ${response.status}`);
  }
  const items = await response.json();
  if (!Array.isArray(items)) return null;
  const issue = items.find(
    (item) =>
      item &&
      !item.pull_request &&
      (item.user?.login === 'github-actions[bot]' || item.user?.type === 'Bot'),
  );
  return issue ?? null;
}

export async function ensureMemoryIssue({
  repository,
  token,
  fetchImpl = fetch,
  logger = console,
}) {
  const existing = await findMemoryIssue({ repository, token, fetchImpl });
  if (existing) {
    return existing;
  }

  // Create label first (HTTP 422 means already exists, which is fine).
  const labelRes = await githubRequest(`${GITHUB_API_BASE}/repos/${repository}/labels`, {
    token,
    method: 'POST',
    body: {
      name: MEMORY_LABEL,
      color: '5319e7',
      description: 'PR 코드 리뷰 팀 의도 및 제외 규칙 학습 메모리',
    },
    fetchImpl,
  });
  if (!labelRes.ok && labelRes.status !== 422) {
    logger.warn(`[review-memory] 라벨 생성 실패(HTTP ${labelRes.status}), 이슈 생성을 계속합니다.`);
  }

  const createRes = await githubRequest(`${GITHUB_API_BASE}/repos/${repository}/issues`, {
    token,
    method: 'POST',
    body: {
      title: MEMORY_ISSUE_TITLE,
      body: renderMemoryIssueBody([]),
      labels: [MEMORY_LABEL],
    },
    fetchImpl,
  });
  if (!createRes.ok) {
    throw new Error(`Memory issue creation HTTP ${createRes.status}`);
  }
  const created = await createRes.json();

  // Close immediately so the team's open issue board stays clean.
  const closeRes = await githubRequest(
    `${GITHUB_API_BASE}/repos/${repository}/issues/${created.number}`,
    {
      token,
      method: 'PATCH',
      body: { state: 'closed' },
      fetchImpl,
    },
  );
  if (!closeRes.ok) {
    logger.warn(`[review-memory] 메모리 이슈 닫기 실패(HTTP ${closeRes.status})`);
  }

  return { ...created, state: 'closed' };
}

export async function loadTeamMemory({
  repository,
  token,
  fetchImpl = fetch,
  repoRoot = process.cwd(),
  logger = console,
}) {
  const staticGuidelines = readStaticGuidelines(repoRoot);
  let entries = [];
  let issueNumber = null;
  let issueUrl = '';

  if (repository && token) {
    try {
      const issue = await findMemoryIssue({ repository, token, fetchImpl });
      if (issue) {
        issueNumber = issue.number ?? null;
        issueUrl = issue.html_url ?? '';
        entries = parseMemoryEntries(issue.body ?? '');
      }
    } catch (error) {
      logger.warn(`[review-memory] 학습 메모리 조회 생략: ${error?.message ?? error}`);
    }
  }

  const promptParts = [];
  if (staticGuidelines) {
    promptParts.push(
      `[저장소 정적 가이드라인 (.github/review-guidelines.md)]\n${staticGuidelines}`,
    );
  }
  if (entries.length > 0) {
    promptParts.push(
      `[팀 학습 메모리 (${entries.length}건, 중복 지적 금지)]\n${entries.map(formatMemoryEntry).join('\n')}`,
    );
  }

  return {
    staticGuidelines,
    entries,
    issueNumber,
    issueUrl,
    promptText: promptParts.join('\n\n'),
  };
}

async function readFreshMemoryIssue({ repository, issueNumber, token, fetchImpl = fetch }) {
  try {
    const response = await githubRequest(
      `${GITHUB_API_BASE}/repos/${repository}/issues/${issueNumber}`,
      { token, fetchImpl },
    );
    if (response.ok) {
      return await response.json();
    }
  } catch {
    // Fall back to label-based lookup when single-issue endpoint is unavailable.
  }
  return findMemoryIssue({ repository, token, fetchImpl });
}

function findMatchingLearning(entries, scope, rule) {
  const compareKey = normalizeRuleCompareKey(scope, rule);
  const normalizedRule = String(rule ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return entries.find(
    (item) =>
      normalizeRuleCompareKey(item.scope, item.rule) === compareKey ||
      item.rule.replace(/\s+/g, ' ').trim().toLowerCase() === normalizedRule,
  );
}

export async function addLearning({
  repository,
  scope = 'general',
  rule,
  author = '',
  prNumber = '',
  dateStr = new Date().toISOString().slice(0, 10),
  token,
  fetchImpl = fetch,
  logger = console,
}) {
  const cleanRule = sanitizeOutputText(String(rule ?? '').replace(/[\r\n]+/g, ' '));
  const cleanScope =
    sanitizeOutputText(String(scope ?? 'general').replace(/[\r\n[\]]+/g, ' ')) || 'general';
  if (!cleanRule) {
    return { ok: false, blocked: false, reason: '규칙 내용이 비어 있습니다.' };
  }

  const securityCheck = isCriticalSecurityRule(`${cleanScope} ${cleanRule}`);
  if (securityCheck.blocked) {
    return {
      ok: false,
      blocked: true,
      reason: `치명적 보안 항목(${securityCheck.reason})은 전역 예외로 저장할 수 없습니다.`,
    };
  }

  const ensured = await ensureMemoryIssue({ repository, token, fetchImpl, logger });
  const sourceParts = [];
  if (prNumber) sourceParts.push(`PR #${prNumber}`);
  if (author) sourceParts.push(`@${author}`);
  if (dateStr) sourceParts.push(dateStr);
  const source = sourceParts.join(', ').replace(/, @/, ' @');

  let lastEntry = null;
  let lastMerged = false;
  let issueUrl = ensured.html_url ?? `https://github.com/${repository}/issues/${ensured.number}`;

  // Read-merge-patch-verify with up to 1 retry on concurrent overwrite.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const latest =
      (await readFreshMemoryIssue({
        repository,
        issueNumber: ensured.number,
        token,
        fetchImpl,
      })) ?? ensured;
    issueUrl = latest.html_url ?? issueUrl;
    const entries = parseMemoryEntries(latest.body ?? '');

    const duplicate = findMatchingLearning(entries, cleanScope, cleanRule);
    let targetEntry;
    let merged = false;
    if (duplicate) {
      duplicate.scope = cleanScope;
      duplicate.rule = cleanRule;
      if (source) duplicate.source = source;
      targetEntry = duplicate;
      merged = true;
    } else {
      targetEntry = {
        id: getNextLearningId(entries),
        scope: cleanScope,
        rule: cleanRule,
        source,
      };
      entries.push(targetEntry);
      while (entries.length > MAX_MEMORY_ITEMS) {
        entries.shift();
      }
    }

    lastEntry = targetEntry;
    lastMerged = merged;

    const patchRes = await githubRequest(
      `${GITHUB_API_BASE}/repos/${repository}/issues/${ensured.number}`,
      {
        token,
        method: 'PATCH',
        body: {
          body: renderMemoryIssueBody(entries),
          state: 'closed',
        },
        fetchImpl,
      },
    );
    if (!patchRes.ok) {
      throw new Error(`Memory issue update HTTP ${patchRes.status}`);
    }

    const verifiedIssue = await readFreshMemoryIssue({
      repository,
      issueNumber: ensured.number,
      token,
      fetchImpl,
    });
    const verifiedEntries = parseMemoryEntries(verifiedIssue?.body ?? '');
    const verifiedMatch = findMatchingLearning(verifiedEntries, cleanScope, cleanRule);
    if (verifiedMatch) {
      return {
        ok: true,
        blocked: false,
        merged,
        retried: attempt > 0,
        entry: verifiedMatch,
        issueNumber: ensured.number,
        issueUrl,
      };
    }

    if (attempt === 0) {
      logger.warn(
        '[review-memory] 동시 수정으로 저장 항목 유실이 감지되어 최신 본문 기준으로 1회 재시도합니다.',
      );
    }
  }

  return {
    ok: true,
    blocked: false,
    merged: lastMerged,
    retried: true,
    entry: lastEntry,
    issueNumber: ensured.number,
    issueUrl,
  };
}

export async function removeLearning({
  repository,
  id,
  token,
  fetchImpl = fetch,
  logger = console,
}) {
  const normalizedId = normalizeLearningId(id);
  if (!normalizedId) {
    return { ok: false, notFound: true, reason: '올바른 규칙 ID 형식(예: L-001)이 아닙니다.' };
  }

  const found = await findMemoryIssue({ repository, token, fetchImpl });
  if (!found) {
    return { ok: false, notFound: true, reason: '저장된 학습 메모리 이슈가 없습니다.' };
  }

  let removedEntry = null;
  let issueUrl = found.html_url ?? `https://github.com/${repository}/issues/${found.number}`;

  // Read-merge-patch-verify with up to 1 retry on concurrent overwrite.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const latest =
      (await readFreshMemoryIssue({
        repository,
        issueNumber: found.number,
        token,
        fetchImpl,
      })) ?? found;
    issueUrl = latest.html_url ?? issueUrl;
    const entries = parseMemoryEntries(latest.body ?? '');
    const index = entries.findIndex((entry) => entry.id.toUpperCase() === normalizedId);

    if (index === -1) {
      if (removedEntry) {
        return {
          ok: true,
          notFound: false,
          retried: attempt > 0,
          removed: removedEntry,
          issueNumber: found.number,
          issueUrl,
        };
      }
      return { ok: false, notFound: true, reason: `${normalizedId} 규칙을 찾을 수 없습니다.` };
    }

    const [removed] = entries.splice(index, 1);
    removedEntry = removed;

    const patchRes = await githubRequest(
      `${GITHUB_API_BASE}/repos/${repository}/issues/${found.number}`,
      {
        token,
        method: 'PATCH',
        body: {
          body: renderMemoryIssueBody(entries),
          state: 'closed',
        },
        fetchImpl,
      },
    );
    if (!patchRes.ok) {
      throw new Error(`Memory issue update HTTP ${patchRes.status}`);
    }

    const verifiedIssue = await readFreshMemoryIssue({
      repository,
      issueNumber: found.number,
      token,
      fetchImpl,
    });
    const verifiedEntries = parseMemoryEntries(verifiedIssue?.body ?? '');
    const stillPresent = verifiedEntries.some((entry) => entry.id.toUpperCase() === normalizedId);
    if (!stillPresent) {
      return {
        ok: true,
        notFound: false,
        retried: attempt > 0,
        removed: removedEntry,
        issueNumber: found.number,
        issueUrl,
      };
    }

    if (attempt === 0) {
      logger.warn(
        '[review-memory] 동시 수정으로 삭제된 규칙 복원이 감지되어 최신 본문 기준으로 1회 재시도합니다.',
      );
    }
  }

  return {
    ok: true,
    notFound: false,
    retried: true,
    removed: removedEntry,
    issueNumber: found.number,
    issueUrl,
  };
}
