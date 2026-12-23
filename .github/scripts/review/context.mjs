import fs from 'node:fs';
import path from 'node:path';
import { CHUNK_TARGET_CHARS } from './core.mjs';
import {
  GITHUB_API_BASE,
  MAX_DIFF_CHARS,
  githubGraphql,
  githubRequest,
  hasReviewMarker,
  normalizePath,
} from './shared.mjs';

export const MAX_FILE_CONTEXT_CHARS = 10_000;
export const TOTAL_FILE_CONTEXT_BUDGET = 32_000;
export const TOTAL_ONE_HOP_BUDGET = 12_000;
export const MAX_ONE_HOP_FILE_CHARS = 3_000;
export const HUNK_CONTEXT_RADIUS = 40;
export const MAX_LINKED_ISSUES = 3;
export const MAX_ISSUE_BODY_CHARS = 1_200;
export { CHUNK_TARGET_CHARS };
export const MAX_CHUNKS = 3;

const EXCLUDED_BASENAMES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml']);
const EXCLUDED_PATH_PATTERNS = [
  /(^|\/)dist\//i,
  /\.min\.[^/]+$/i,
  /\.map$/i,
  /\.(svg|png|jpe?g|webp|gif|ico|woff2?|ttf|excalidraw)$/i,
];

const JS_TS_EXT_REGEX = /\.(?:[cm]?[jt]sx?)$/i;
const IMPORT_SPECIFIER_REGEX =
  /(?:(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?|import\s*\(\s*)['"]([^'"]+)['"]/g;
const RESOLVE_EXTENSIONS = [
  '',
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '/index.ts',
  '/index.tsx',
  '/index.js',
];
const CORE_DEPENDENCY_NAMES = [
  'react',
  'react-dom',
  'react-router',
  '@tanstack/react-query',
  'zustand',
  'styled-components',
  'vaul',
  'vite',
  'typescript',
];

const REVIEW_THREADS_QUERY = `
query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) {
    pullRequest(number: $number) {
      reviewThreads(first: 100) {
        nodes {
          isResolved
          path
          line
          originalLine
          comments(first: 30) {
            nodes {
              id
              databaseId
              body
              author { login }
            }
          }
        }
      }
    }
  }
}
`;

export function shouldExcludeFile(filename) {
  const normalized = normalizePath(filename);
  if (!normalized) return true;
  const basename = normalized.split('/').pop() ?? normalized;
  if (EXCLUDED_BASENAMES.has(basename.toLowerCase())) {
    return true;
  }
  return EXCLUDED_PATH_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function parsePatchLines(patch) {
  const validLines = new Set();
  const rightLines = new Map();
  if (typeof patch !== 'string' || !patch) {
    return { validLines, rightLines, annotatedPatch: '' };
  }

  let rightLine = 0;
  let inHunk = false;
  const lines = patch.replace(/\r\n?/g, '\n').split('\n');
  const annotatedLines = [];

  for (const line of lines) {
    const hunkMatch = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
    if (hunkMatch) {
      rightLine = Number(hunkMatch[1]);
      inHunk = true;
      annotatedLines.push(line);
      continue;
    }
    if (!inHunk) {
      annotatedLines.push(line);
      continue;
    }

    if (line.startsWith('+') || line.startsWith(' ')) {
      validLines.add(rightLine);
      rightLines.set(rightLine, line.slice(1));
      annotatedLines.push(`[L${rightLine}] ${line}`);
      rightLine += 1;
    } else if (line.startsWith('-')) {
      annotatedLines.push(`[DEL] ${line}`);
    } else {
      annotatedLines.push(line);
    }
  }

  return {
    validLines,
    rightLines,
    annotatedPatch: annotatedLines.join('\n'),
  };
}

export function parseValidLinesFromPatch(patch) {
  return parsePatchLines(patch).validLines;
}

function truncateBlockSafely(block, maxLen) {
  if (maxLen <= 0) return '';
  if (block.length <= maxLen) return block;
  const slice = block.slice(0, maxLen);
  const lastNewline = slice.lastIndexOf('\n');
  if (lastNewline > Math.floor(maxLen * 0.4)) {
    return slice.slice(0, lastNewline);
  }
  return slice;
}

export function buildDiffContext(files, maxChars = MAX_DIFF_CHARS) {
  const validLinesByPath = new Map();
  const rightLinesByPath = new Map();
  const blocks = [];
  let totalChars = 0;
  let reviewedFileCount = 0;
  let excludedFileCount = 0;
  let truncated = false;
  const omittedPaths = [];

  for (const file of files ?? []) {
    const filename = normalizePath(file?.filename);
    if (shouldExcludeFile(filename)) {
      excludedFileCount += 1;
      continue;
    }

    reviewedFileCount += 1;
    let annotatedPatch = '';
    if (typeof file?.patch === 'string' && file.patch) {
      const parsedPatch = parsePatchLines(file.patch);
      validLinesByPath.set(filename, parsedPatch.validLines);
      rightLinesByPath.set(filename, parsedPatch.rightLines);
      annotatedPatch = parsedPatch.annotatedPatch;
    } else {
      validLinesByPath.set(filename, new Set());
      rightLinesByPath.set(filename, new Map());
    }

    if (truncated) {
      omittedPaths.push(filename);
      continue;
    }

    const status = file?.status ?? 'modified';
    const patchBody = annotatedPatch || '(binary or patch omitted)';
    const block = `--- file: ${filename} (${status})\n${patchBody}\n`;

    if (totalChars + block.length > maxChars) {
      const remaining = Math.max(0, maxChars - totalChars);
      const clipped = truncateBlockSafely(block, remaining);
      if (clipped.trim()) {
        blocks.push(clipped);
      } else if (blocks.length === 0 && maxChars > 0) {
        // Ensure a single oversized file never produces an empty diff.
        blocks.push(block.slice(0, maxChars));
      }
      blocks.push(
        `\n... (diff가 ${maxChars.toLocaleString('en-US')}자 상한을 초과하여 일부 생략되었습니다.)\n`,
      );
      omittedPaths.push(filename);
      truncated = true;
      totalChars = maxChars;
    } else {
      blocks.push(block);
      totalChars += block.length;
    }
  }

  return {
    diffText: blocks.join('\n'),
    validLinesByPath,
    rightLinesByPath,
    reviewedFileCount,
    excludedFileCount,
    truncated,
    omittedPaths,
  };
}

function getModuleGroupKey(filename) {
  const normalized = normalizePath(filename);
  const parts = normalized.split('/');
  if (parts.length <= 1) return '(root)';
  if (parts[0] === 'src' && parts.length >= 3) {
    return `${parts[0]}/${parts[1]}`;
  }
  return parts[0];
}

function estimateFileDiffSize(file) {
  const patchLen = typeof file?.patch === 'string' ? file.patch.length : 40;
  return patchLen + String(file?.filename ?? '').length + 60;
}

export function chunkFilesForReview(
  files,
  { targetChars = CHUNK_TARGET_CHARS, maxChunks = MAX_CHUNKS } = {},
) {
  const reviewable = (files ?? []).filter((file) => !shouldExcludeFile(file?.filename));
  if (reviewable.length === 0) return [];

  const totalSize = reviewable.reduce((sum, file) => sum + estimateFileDiffSize(file), 0);
  if (totalSize <= targetChars || reviewable.length === 1 || maxChunks <= 1) {
    return [reviewable];
  }

  const groupsMap = new Map();
  for (const file of reviewable) {
    const key = getModuleGroupKey(file.filename);
    if (!groupsMap.has(key)) {
      groupsMap.set(key, { key, files: [], size: 0 });
    }
    const group = groupsMap.get(key);
    group.files.push(file);
    group.size += estimateFileDiffSize(file);
  }

  const groups = [...groupsMap.values()].sort((a, b) => b.size - a.size);
  const chunks = [];

  for (const group of groups) {
    let targetChunk = chunks.find((chunk) => chunk.size + group.size <= targetChars);
    if (!targetChunk && chunks.length < maxChunks) {
      targetChunk = { files: [], size: 0 };
      chunks.push(targetChunk);
    }
    if (!targetChunk) {
      targetChunk = chunks.reduce((min, cur) => (cur.size < min.size ? cur : min), chunks[0]);
    }
    targetChunk.files.push(...group.files);
    targetChunk.size += group.size;
  }

  return chunks.filter((chunk) => chunk.files.length > 0).map((chunk) => chunk.files);
}

function resolveSafePath(repoRoot, relativePath) {
  const rootResolved = path.resolve(repoRoot);
  const targetResolved = path.resolve(rootResolved, normalizePath(relativePath));
  if (targetResolved === rootResolved || !targetResolved.startsWith(`${rootResolved}${path.sep}`)) {
    return null;
  }
  return targetResolved;
}

function readUtf8IfExists(absPath) {
  if (!absPath) return null;
  try {
    const stat = fs.statSync(absPath);
    if (!stat.isFile() || stat.size > 512_000) return null;
    const content = fs.readFileSync(absPath, 'utf8');
    if (content.includes('\u0000')) return null;
    return content.replace(/\r\n?/g, '\n');
  } catch {
    return null;
  }
}

function extractHunkRanges(patch, totalLines, radius = HUNK_CONTEXT_RADIUS) {
  if (typeof patch !== 'string' || !patch) return [];
  const ranges = [];
  const regex = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm;
  let match;
  while ((match = regex.exec(patch)) !== null) {
    const start = Number(match[1]);
    const count = match[2] !== undefined ? Number(match[2]) : 1;
    if (!Number.isInteger(start) || start <= 0) continue;
    const from = Math.max(1, start - radius);
    const to = Math.min(totalLines, start + Math.max(count, 1) - 1 + radius);
    ranges.push([from, to]);
  }
  if (ranges.length === 0) return [];

  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1] + 1) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

function formatNumberedLines(lines, startLine, endLine) {
  const out = [];
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    out.push(`[L${lineNo}] ${lines[lineNo - 1] ?? ''}`);
  }
  return out.join('\n');
}

function buildFileContextSnippet(content, patch, maxFileChars = MAX_FILE_CONTEXT_CHARS) {
  const lines = content.split('\n');
  if (content.length <= maxFileChars) {
    return formatNumberedLines(lines, 1, lines.length);
  }

  // Extract top imports / type declarations (up to 60 lines) + hunk +-40 lines.
  const topLimit = Math.min(lines.length, 60);
  let headerEnd = 1;
  for (let i = 0; i < topLimit; i += 1) {
    const trimmed = lines[i].trim();
    if (
      !trimmed ||
      trimmed.startsWith('import ') ||
      trimmed.startsWith('export type ') ||
      trimmed.startsWith('export interface ') ||
      trimmed.startsWith('type ') ||
      trimmed.startsWith('interface ') ||
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*')
    ) {
      headerEnd = i + 1;
    } else if (i > 5) {
      break;
    }
  }

  const hunkRanges = extractHunkRanges(patch, lines.length, HUNK_CONTEXT_RADIUS);
  const allRanges = [[1, Math.min(lines.length, Math.max(headerEnd, 20))], ...hunkRanges];
  allRanges.sort((a, b) => a[0] - b[0]);
  const merged = [allRanges[0]];
  for (let i = 1; i < allRanges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = allRanges[i];
    if (curr[0] <= prev[1] + 1) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const sections = [];
  let chars = 0;
  for (const [from, to] of merged) {
    const chunk = formatNumberedLines(lines, from, to);
    const sep = sections.length > 0 ? '\n...\n' : '';
    if (chars + sep.length + chunk.length > maxFileChars) {
      const remaining = maxFileChars - chars - sep.length;
      if (remaining > 80) {
        sections.push(`${sep}${truncateBlockSafely(chunk, remaining)}\n... (파일 상한 도달)`);
      }
      break;
    }
    sections.push(`${sep}${chunk}`);
    chars += sep.length + chunk.length;
  }

  return sections.join('');
}

function resolveImportToRelPath(fromFile, specifier, repoRoot) {
  let candidateBase;
  if (specifier.startsWith('@/')) {
    candidateBase = `src/${specifier.slice(2)}`;
  } else if (specifier.startsWith('./') || specifier.startsWith('../')) {
    candidateBase = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
  } else {
    return null;
  }

  for (const ext of RESOLVE_EXTENSIONS) {
    const rel = normalizePath(`${candidateBase}${ext}`);
    if (!rel || shouldExcludeFile(rel)) continue;
    const abs = resolveSafePath(repoRoot, rel);
    if (!abs) continue;
    try {
      if (fs.statSync(abs).isFile()) {
        return { rel, abs };
      }
    } catch {
      // Try next candidate extension.
    }
  }
  return null;
}

function extractOneHopSummary(content, maxChars = MAX_ONE_HOP_FILE_CHARS) {
  if (content.length <= maxChars) return content;

  const lines = content.split('\n');
  const selected = [];
  let inBlock = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      /^export\s+(?:default\s+)?(?:type|interface|const|let|function|async\s+function|class|enum)\b/.test(
        trimmed,
      )
    ) {
      selected.push(line);
      inBlock = trimmed.includes('{') && !trimmed.includes('}') ? 12 : 2;
      continue;
    }
    if (inBlock > 0) {
      selected.push(line);
      inBlock -= 1;
      if (trimmed === '}' || trimmed === '};') {
        inBlock = 0;
      }
    }
  }

  const summary = selected.length > 0 ? selected.join('\n') : content;
  return summary.length > maxChars
    ? `${truncateBlockSafely(summary, maxChars)}\n... (참조 파일 요약 상한 도달)`
    : summary;
}

function collectDependencySummary(repoRoot) {
  const pkgPath = resolveSafePath(repoRoot, 'package.json');
  const raw = readUtf8IfExists(pkgPath);
  if (!raw) return '';
  try {
    const pkg = JSON.parse(raw);
    const mergedDeps = { ...(pkg.devDependencies ?? {}), ...(pkg.dependencies ?? {}) };
    const entries = [];
    for (const name of CORE_DEPENDENCY_NAMES) {
      if (typeof mergedDeps[name] === 'string') {
        entries.push(`${name}@${mergedDeps[name]}`);
      }
    }
    for (const [name, version] of Object.entries(mergedDeps)) {
      if (name.startsWith('@radix-ui/') && typeof version === 'string') {
        entries.push(`${name}@${version}`);
      }
    }
    return entries.join(', ');
  } catch {
    return '';
  }
}

export function collectLocalFileContext(
  files,
  {
    repoRoot = process.cwd(),
    maxFileChars = MAX_FILE_CONTEXT_CHARS,
    totalBudget = TOTAL_FILE_CONTEXT_BUDGET,
    oneHopBudget = TOTAL_ONE_HOP_BUDGET,
  } = {},
) {
  const fileContexts = new Map();
  const changedSet = new Set();
  const fileBlocks = [];
  let usedFileBudget = 0;
  let hasGithubChange = false;
  const rawChangedContents = new Map();

  for (const file of files ?? []) {
    const rel = normalizePath(file?.filename);
    if (!rel || shouldExcludeFile(rel)) continue;
    changedSet.add(rel);
    if (rel.startsWith('.github/')) {
      hasGithubChange = true;
    }
    if (file?.status === 'removed') continue;

    const abs = resolveSafePath(repoRoot, rel);
    const content = readUtf8IfExists(abs);
    if (!content) continue;
    rawChangedContents.set(rel, content);

    if (usedFileBudget >= totalBudget) continue;
    const allowedChars = Math.min(maxFileChars, totalBudget - usedFileBudget);
    if (allowedChars < 120) continue;

    const snippet = buildFileContextSnippet(content, file?.patch ?? '', allowedChars);
    fileContexts.set(rel, snippet);
    const block = `--- full/window context: ${rel}\n${snippet}`;
    fileBlocks.push(block);
    usedFileBudget += block.length;
  }

  // 1-hop local imports + .github/workflows sibling files.
  const oneHopSeen = new Set();
  const oneHopBlocks = [];
  let usedOneHopBudget = 0;

  const tryAddOneHop = (rel, abs) => {
    if (!rel || !abs || changedSet.has(rel) || oneHopSeen.has(rel)) return;
    if (usedOneHopBudget >= oneHopBudget) return;
    const content = readUtf8IfExists(abs);
    if (!content) return;
    oneHopSeen.add(rel);
    const allowed = Math.min(MAX_ONE_HOP_FILE_CHARS, oneHopBudget - usedOneHopBudget);
    if (allowed < 100) return;
    const summary = extractOneHopSummary(content, allowed);
    const block = `--- referenced file: ${rel}\n${summary}`;
    oneHopBlocks.push(block);
    usedOneHopBudget += block.length;
  };

  for (const [rel, content] of rawChangedContents.entries()) {
    if (!JS_TS_EXT_REGEX.test(rel)) continue;
    IMPORT_SPECIFIER_REGEX.lastIndex = 0;
    let match;
    while ((match = IMPORT_SPECIFIER_REGEX.exec(content)) !== null) {
      const specifier = match[1];
      if (!specifier) continue;
      const resolved = resolveImportToRelPath(rel, specifier, repoRoot);
      if (resolved) {
        tryAddOneHop(resolved.rel, resolved.abs);
      }
      if (usedOneHopBudget >= oneHopBudget) break;
    }
    if (usedOneHopBudget >= oneHopBudget) break;
  }

  if (hasGithubChange && usedOneHopBudget < oneHopBudget) {
    const workflowsAbs = resolveSafePath(repoRoot, '.github/workflows');
    if (workflowsAbs) {
      try {
        const entries = fs.readdirSync(workflowsAbs).sort();
        for (const name of entries) {
          if (!/\.(?:ya?ml)$/i.test(name)) continue;
          const rel = `.github/workflows/${name}`;
          const abs = resolveSafePath(repoRoot, rel);
          tryAddOneHop(rel, abs);
          if (usedOneHopBudget >= oneHopBudget) break;
        }
      } catch {
        // Workflows directory missing or unreadable; skip cleanly.
      }
    }
  }

  const dependencySummary = collectDependencySummary(repoRoot);

  return {
    fileContexts,
    fileContextText: fileBlocks.join('\n\n'),
    oneHopText: oneHopBlocks.join('\n\n'),
    dependencySummary,
  };
}

export function parseLinkedIssueNumbers(prBody, maxCount = MAX_LINKED_ISSUES) {
  if (typeof prBody !== 'string' || !prBody.trim()) return [];
  const regex = /(?:closes?|fix(?:es)?|resolves?)\s+#(\d+)/gi;
  const seen = new Set();
  const numbers = [];
  let match;
  while ((match = regex.exec(prBody)) !== null) {
    const num = Number(match[1]);
    if (!Number.isInteger(num) || num <= 0 || seen.has(num)) continue;
    seen.add(num);
    numbers.push(num);
    if (numbers.length >= maxCount) break;
  }
  return numbers;
}

export async function fetchLinkedIssues({
  repository,
  prBody,
  token,
  fetchImpl = fetch,
  logger = console,
}) {
  const issueNumbers = parseLinkedIssueNumbers(prBody, MAX_LINKED_ISSUES);
  if (issueNumbers.length === 0) return [];

  const issues = [];
  for (const num of issueNumbers) {
    try {
      const response = await githubRequest(`${GITHUB_API_BASE}/repos/${repository}/issues/${num}`, {
        token,
        fetchImpl,
      });
      if (!response.ok) continue;
      const data = await response.json();
      if (!data || data.pull_request) continue;
      const body = String(data.body ?? '').trim();
      issues.push({
        number: num,
        title: String(data.title ?? '').trim(),
        body:
          body.length > MAX_ISSUE_BODY_CHARS ? `${body.slice(0, MAX_ISSUE_BODY_CHARS)}...` : body,
      });
    } catch (error) {
      logger.warn(`[code-review] 연결 이슈 #${num} 조회 생략: ${error?.message ?? error}`);
    }
  }
  return issues;
}

export function buildThreadsFromRestComments(restComments = []) {
  const byId = new Map();
  const childrenByRoot = new Map();

  for (const comment of restComments ?? []) {
    if (!comment || typeof comment.id !== 'number') continue;
    byId.set(comment.id, comment);
  }

  for (const comment of restComments ?? []) {
    if (!comment || typeof comment.id !== 'number') continue;
    let rootId = comment.id;
    let guard = 0;
    while (byId.get(rootId)?.in_reply_to_id && guard < 20) {
      const parentId = byId.get(rootId).in_reply_to_id;
      if (!byId.has(parentId)) break;
      rootId = parentId;
      guard += 1;
    }
    if (!childrenByRoot.has(rootId)) {
      childrenByRoot.set(rootId, []);
    }
    childrenByRoot.get(rootId).push(comment);
  }

  const threads = [];
  for (const [rootId, items] of childrenByRoot.entries()) {
    const sorted = [...items].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
    const root = byId.get(rootId) ?? sorted[0];
    threads.push({
      path: normalizePath(root?.path),
      line: root?.line ?? root?.original_line ?? null,
      isResolved: false,
      comments: sorted.map((c) => ({
        id: c.id,
        author: c.user?.login ?? 'unknown',
        body: String(c.body ?? '').trim(),
      })),
    });
  }
  return threads;
}

export async function fetchReviewThreads({
  repository,
  prNumber,
  token,
  fetchImpl = fetch,
  existingReviewComments = [],
  logger = console,
}) {
  const [owner, name] = String(repository ?? '').split('/');
  const number = Number(prNumber);
  if (owner && name && Number.isInteger(number) && number > 0) {
    try {
      const data = await githubGraphql(
        REVIEW_THREADS_QUERY,
        { owner, name, number },
        { token, fetchImpl },
      );
      const nodes = data?.repository?.pullRequest?.reviewThreads?.nodes;
      if (Array.isArray(nodes)) {
        return nodes
          .filter(Boolean)
          .map((node) => ({
            path: normalizePath(node.path),
            line: node.line ?? node.originalLine ?? null,
            isResolved: Boolean(node.isResolved),
            comments: (node.comments?.nodes ?? []).filter(Boolean).map((c) => ({
              id: c.databaseId ?? c.id,
              author: c.author?.login ?? 'unknown',
              body: String(c.body ?? '').trim(),
            })),
          }))
          .filter((thread) => thread.comments.length > 0);
      }
    } catch (error) {
      logger.warn(
        `[code-review] GraphQL reviewThreads 조회 실패, REST 스레드 재구성으로 폴백합니다: ${error?.message ?? error}`,
      );
    }
  }

  return buildThreadsFromRestComments(existingReviewComments);
}

export function formatPriorDiscussionContext({
  linkedIssues = [],
  reviewThreads = [],
  issueComments = [],
} = {}) {
  const sections = [];

  if (linkedIssues.length > 0) {
    const lines = ['[연결 이슈]'];
    for (const issue of linkedIssues) {
      lines.push(`- #${issue.number} ${issue.title}`);
      if (issue.body) {
        lines.push(`  ${issue.body.replace(/\n+/g, ' ').slice(0, MAX_ISSUE_BODY_CHARS)}`);
      }
    }
    sections.push(lines.join('\n'));
  }

  if (reviewThreads.length > 0) {
    const lines = ['[기존 인라인 리뷰 스레드 및 작성자 답글]'];
    for (const thread of reviewThreads.slice(0, 30)) {
      const statusTag = thread.isResolved ? '해결됨' : '진행중';
      const loc = thread.line ? `${thread.path}:${thread.line}` : thread.path;
      lines.push(`- (${statusTag}) ${loc}`);
      for (const comment of thread.comments.slice(0, 8)) {
        const snippet = String(comment.body ?? '')
          .replace(/\s+/g, ' ')
          .slice(0, 400);
        lines.push(`  @${comment.author}: ${snippet}`);
      }
    }
    sections.push(lines.join('\n'));
  }

  const teamComments = (issueComments ?? []).filter(
    (comment) =>
      comment &&
      typeof comment.body === 'string' &&
      comment.body.trim() &&
      !hasReviewMarker(comment.body),
  );
  if (teamComments.length > 0) {
    const lines = ['[PR 일반 코멘트]'];
    for (const comment of teamComments.slice(-15)) {
      const author = comment.user?.login ?? 'unknown';
      const snippet = comment.body.replace(/\s+/g, ' ').trim().slice(0, 400);
      lines.push(`- @${author}: ${snippet}`);
    }
    sections.push(lines.join('\n'));
  }

  if (sections.length === 0) return '';
  return `PR 기존 논의 및 작성자 의도:\n${sections.join('\n\n')}`;
}

function hasMergeCommit(commits) {
  if (!Array.isArray(commits)) return false;
  return commits.some((commit) => Array.isArray(commit?.parents) && commit.parents.length > 1);
}

function intersectIncrementalFilesWithPr(compareFiles, prFiles) {
  const prValidLinesByPath = new Map();
  for (const file of prFiles ?? []) {
    const filename = normalizePath(file?.filename);
    if (!filename) continue;
    const validLines =
      typeof file?.patch === 'string' && file.patch
        ? parseValidLinesFromPatch(file.patch)
        : new Set();
    prValidLinesByPath.set(filename, validLines);
  }

  const filtered = [];
  for (const file of compareFiles ?? []) {
    const filename = normalizePath(file?.filename);
    if (!filename || !prValidLinesByPath.has(filename)) continue;

    const prLines = prValidLinesByPath.get(filename);
    if (typeof file?.patch === 'string' && file.patch && prLines.size > 0) {
      const compareLines = parseValidLinesFromPatch(file.patch);
      if (compareLines.size > 0) {
        let hasOverlap = false;
        for (const line of compareLines) {
          if (prLines.has(line)) {
            hasOverlap = true;
            break;
          }
        }
        if (!hasOverlap) continue;
      }
    }

    filtered.push(file);
  }
  return filtered;
}

export async function fetchIncrementalFiles({
  repository,
  lastReviewedSha,
  headSha,
  prFiles = [],
  forceFullDiff = false,
  token,
  fetchImpl = fetch,
  logger = console,
}) {
  if (!forceFullDiff && lastReviewedSha && headSha && lastReviewedSha !== headSha) {
    try {
      const url = `${GITHUB_API_BASE}/repos/${repository}/compare/${encodeURIComponent(lastReviewedSha)}...${encodeURIComponent(headSha)}`;
      const response = await githubRequest(url, { token, fetchImpl });
      if (response.ok) {
        const data = await response.json();
        if (data?.status === 'diverged' || data?.status === 'behind') {
          logger.warn(
            `[code-review] 증분 Compare 상태가 ${data.status}이므로 전체 PR diff로 폴백합니다.`,
          );
          return { files: prFiles, isIncremental: false, baseSha: null };
        }
        if (hasMergeCommit(data?.commits)) {
          logger.warn('[code-review] 증분 구간에 병합 커밋이 포함되어 전체 PR diff로 폴백합니다.');
          return { files: prFiles, isIncremental: false, baseSha: null };
        }
        if (Array.isArray(data?.files)) {
          const intersected = intersectIncrementalFilesWithPr(data.files, prFiles);
          return { files: intersected, isIncremental: true, baseSha: lastReviewedSha };
        }
      }
      logger.warn(
        `[code-review] 증분 Compare API 조회 실패(HTTP ${response.status}), 전체 PR diff로 폴백합니다.`,
      );
    } catch (error) {
      logger.warn(
        `[code-review] 증분 Compare API 오류, 전체 PR diff로 폴백합니다: ${error?.message ?? error}`,
      );
    }
  }

  return { files: prFiles, isIncremental: false, baseSha: null };
}
