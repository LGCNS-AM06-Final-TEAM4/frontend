# 리테일 도메인 최종 프로젝트 frontend

LG CNS AM Inspire Camp 6기 최종 프로젝트 4조의 프론트엔드 레포입니다. 백엔드는 [backend](https://github.com/LGCNS-AM06-Final-TEAM4/backend) 레포에 있습니다.

서비스명은 **요리조리**입니다. 화면 구성과 route는 화면명세서를 따릅니다.

## 기술 스택

| 영역            | 기술                                                         |
| --------------- | ------------------------------------------------------------ |
| 언어, 빌드      | TypeScript, React 19, Vite (SPA)                             |
| 라우팅          | React Router v7                                              |
| 스타일          | styled-components, Figma 변수에서 옮긴 `src/styles/theme.ts` |
| 서버 상태       | TanStack Query                                               |
| 클라이언트 상태 | Zustand                                                      |
| 통신            | axios, Gateway `/api/**` 한 곳만 호출                        |
| 배포            | S3 + CloudFront (GitHub Actions)                             |

## 시작하기

Node 22와 npm을 씁니다. `nvm`을 쓰면 레포 루트에서 `nvm use`만 하면 됩니다.

```bash
npm ci
cp .env.example .env.local
npm run dev          # http://localhost:5173
```

로컬 개발 서버는 `/api/**` 요청을 `VITE_API_PROXY_TARGET`(기본 `http://localhost:8080`)의 Gateway로 넘깁니다.

| 명령                                 | 하는 일                     |
| ------------------------------------ | --------------------------- |
| `npm run dev`                        | 개발 서버                   |
| `npm run build`                      | 타입 검사 후 `dist/`에 빌드 |
| `npm run typecheck`                  | 타입 검사만                 |
| `npm run lint`, `npm run lint:style` | ESLint, Stylelint           |
| `npm run format`                     | Prettier로 전체 정리        |

패키지를 추가할 때는 `npm install`로 하고 `package-lock.json`도 같이 커밋해 주세요. yarn, pnpm 잠금 파일은 올리지 않습니다.

## 폴더 구조

```
src/
├── assets/icons/   Figma에서 내보낸 SVG (import Icon from './x.svg?react')
├── components/     여러 화면에서 쓰는 공통 컴포넌트
├── constants/      route 등 상수
├── hooks/          공통 훅
├── layout/         화면 틀 (모바일 전용, 태블릿·데스크톱은 안내 화면)
├── lib/            axios 인스턴스, QueryClient
├── pages/          화면 단위 컴포넌트 (화면명세서 route 기준)
├── services/       API 호출 함수
├── stores/         Zustand 스토어
├── styles/         theme, 전역 스타일, 폰트
├── types/          공통 타입
└── utils/          유틸 함수
```

컴포넌트 스타일은 같은 폴더의 `*.styles.ts`에 두고 `import * as S from './X.styles'`로 씁니다.

## 디자인 토큰

`src/styles/theme.ts`의 이름은 Figma와 같습니다. 색상·간격·라운드는 Figma 변수의 Code syntax(Web)에 적힌 경로를 그대로 씁니다.

| Figma                           | 코드                               |
| ------------------------------- | ---------------------------------- |
| 변수 `grayScale/gy800`          | `theme.colors.grayScale.gy800`     |
| 변수 `primary/pp500`            | `theme.colors.primary.pp500`       |
| 변수 `spacing/s16`              | `theme.spacing.s16`                |
| 변수 `radius/r12`               | `theme.radius.r12`                 |
| 텍스트 스타일 `header/h2`       | `theme.typography.header.h2`       |
| 텍스트 스타일 `body/xl500`      | `theme.typography.body.xl500`      |
| 이펙트 스타일 `dropShadow/ds200` | `theme.dropShadow.ds200`           |

텍스트 스타일 이름 끝의 숫자는 font-weight입니다(`body/m500` = 14px Medium).

길이는 모두 rem으로 씁니다. 토큰에 없는 값은 Figma px 값을 16으로 나눠 직접 적습니다(56px → `3.5rem`).

색상·간격·라운드·그림자는 `:root` CSS 변수로도 선언돼 있어 styled-components 밖(인라인 스타일, SVG 등)에서도 쓸 수 있습니다. 이름은 Figma 이름에서 `/`만 `-`로 바꿉니다.

```css
color: var(--grayScale-gy800);
padding: var(--spacing-s16);
```

### transient props

스타일에만 쓰는 props는 `$`를 붙여 DOM으로 넘어가지 않게 합니다.

```tsx
const Chip = styled.button<{ $selected: boolean }>`
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors.primary.pp500 : theme.colors.grayScale.gy600};
`;

<Chip $selected={isSelected} onClick={toggle} />;
```

## 커밋과 PR 검사

- 커밋할 때 바뀐 파일에 ESLint, Prettier, Stylelint가 자동으로 돕니다.
- 커밋 메시지 첫 줄이 `feat(2.3.1): 요약` 형식이 아니면 커밋이 막힙니다. 타입은 브랜치와 같은 `feat`, `fix`, `refactor`, `docs`, `chore`입니다.
- PR을 열면 `ci` 워크플로가 타입 검사, 린트, 빌드를 확인합니다.

## 협업 규칙

브랜치, 커밋, PR, 리뷰 규칙은 backend 레포의 [협업규칙.md](https://github.com/LGCNS-AM06-Final-TEAM4/backend/blob/develop/docs/협업규칙.md)를 같이 씁니다. 처음 합류하면 이 문서부터 읽어 주세요.
