// 형식: feat(2.3.1): 환불 API 구현
import { readFileSync } from 'node:fs';

const message = readFileSync(process.argv[2], 'utf8');
const firstLine = message.split('\n')[0].trim();

// git 자동 머지·리버트 커밋은 통과
if (/^(Merge|Revert) /.test(firstLine)) process.exit(0);

const pattern = /^(feat|fix|refactor|docs|chore)\(\d+(\.\d+)*\): \S.*$/;
if (!pattern.test(firstLine)) {
  console.error(`커밋 메시지 첫 줄이 규칙과 다릅니다: "${firstLine}"`);
  console.error(
    '형식: feat|fix|refactor|docs|chore(WBS번호): 요약  (예: feat(2.3.1): 환불 API 구현)',
  );
  process.exit(1);
}
