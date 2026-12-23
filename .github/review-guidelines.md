# 프론트엔드 코드 리뷰 가이드라인

리뷰할 때 참고하는 팀 규칙입니다. 저장소 문서와 코드, PR 리뷰에서 합의한 내용만 적고 끝에 근거를 붙입니다. 시크릿이나 토큰 노출, XSS, 인증 우회 같은 보안 결함은 아래 예외보다 항상 우선합니다.

## 스택과 구조

- React 19, TypeScript, Vite로 만든 SPA다. 서버 렌더링이 없으므로 하이드레이션 불일치는 지적하지 않는다. (README)
- Node 22와 npm만 쓴다. 패키지를 더하면 `package-lock.json`도 함께 커밋하고 yarn, pnpm 잠금 파일은 올리지 않는다. (README, 협업규칙)
- 서버 상태는 TanStack Query, 클라이언트 상태는 Zustand로 관리한다. API 호출 함수는 `src/services/`에 두고 Gateway의 `/api/**` 한 곳만 부른다. (README)

## 스타일

- 컴포넌트 스타일은 같은 폴더의 `*.styles.ts`에 두고 `import * as S`로 쓴다. (README)
- 색상, 간격, 라운드, 그림자, 글자 스타일은 `src/styles/theme.ts` 토큰이나 `:root` CSS 변수를 쓴다. 토큰에 없는 길이는 Figma px 값을 16으로 나눠 rem으로 적는다. (README)
- 스타일에만 쓰는 props에는 `$`를 붙인다. (README)

## 놓치면 안 되는 결함

- 모달, 시트, 코치마크는 열리면 포커스가 안으로 들어가고, 닫히면 열었던 요소로 돌아가야 한다. 건너뛰기, 완료, ESC, 뒤로가기가 모두 같은 닫기 처리를 거쳐 단계까지 초기화해야 한다. (PR #24)
- 오버레이는 작은 화면에서 넘치지 않게 최대 높이와 내부 스크롤이 있어야 한다. (PR #24)
- 하단 탭 높이처럼 바뀔 수 있는 값은 처음 한 번만 재지 않고 변화를 따라가야 한다. (PR #24)
- 글자와 배경의 대비, 키보드 포커스 표시가 충분해야 한다. (PR #24)
- 되돌리기는 직전 상태를 그대로 복원해야 한다. (PR #27)

## 의도한 설계라 지적하지 않는 것

- `autoSaver`가 409를 받으면 보류 중인 값을 버리고 최신 내용을 다시 불러오는 것. 버전 처리 방식은 백엔드에 달려 있다. (PR #27)
- `hasPending()`이 반응형이 아닌 것. 화면을 떠나는 시점에 확인하는 용도다. (PR #27)
- 다음 저장이 시작될 때까지 이전 저장 상태를 유지하는 것. 표시가 깜빡이지 않게 하려는 것이다. (PR #27)
- `useBackToClose`가 `UNSAFE_DataRouterContext`로 라우터 상태를 직접 읽는 것. `useNavigation`은 늦게 반영된다. (PR #24)
- `description`이 없는 `Modal`, `BottomSheet`가 `aria-describedby`에 `undefined`를 넘기는 것. (`Modal.tsx`, `BottomSheet.tsx`)

## 심각도

- 버그, 보안, 데이터 정합성, 빌드 실패만 Critical이나 Major로 올린다. 취향이나 제안, ESLint와 Prettier와 Stylelint가 잡는 형식 문제는 올리지 않는다. (협업규칙 리뷰, README)
- PR 본문에 적힌 분할 범위와 알려진 한계, 스레드에서 의도라고 답한 내용은 다시 지적하지 않는다.
