import { css } from 'styled-components';

// Figma 변수 Code syntax(Web) 경로와 동일
const colors = {
  primary: {
    pp700: '#3730A3',
    pp500: '#4F46E5',
    pp100: '#EEEDFD',
  },
  accent: {
    lm: '#E6FF12',
  },
  mole: {
    brown: '#B97C5C',
    cream: '#FCEBD3',
    pink: '#F2A69A',
  },
  grayScale: {
    white: '#FFFFFF',
    gy50: '#F5F5F7',
    gy100: '#EBEBED',
    gy200: '#D2D2D7',
    gy400: '#AEAEB2',
    gy600: '#6E6E73',
    gy800: '#2C2C2E',
    black: '#111111',
  },
  status: {
    rd: '#D63B58',
  },
  transparency: {
    bk50: 'rgba(17, 17, 17, 0.5)',
  },
} as const;

const spacing = {
  s4: '4px',
  s8: '8px',
  s16: '16px',
  s24: '24px',
} as const;

const radius = {
  r4: '4px',
  r8: '8px',
  r12: '12px',
  r16: '16px',
  r24: '24px',
  full: '999px',
} as const;

const dropShadow = {
  ds100: '0 1px 4px 0 rgba(31, 26, 77, 0.1)',
  ds200: '0 4px 16px 0 rgba(31, 26, 77, 0.06), 0 1px 3px 0 rgba(31, 26, 77, 0.04)',
  ds300: '0 8px 24px 0 rgba(26, 18, 64, 0.08)',
  ds400: '0 8px 20px 0 rgba(18, 18, 38, 0.22)',
  dsBrand: '0 6px 16px 0 rgba(79, 69, 229, 0.25)',
  dsFocus: '0 0 14px 0 rgba(79, 69, 229, 0.22)',
} as const;

const weight = { regular: 400, medium: 500, semibold: 600 } as const;

const createFontStyle = (size: number, lineHeight: number, fontWeight: number) => css`
  font-size: ${size}px;
  font-weight: ${fontWeight};
  line-height: ${lineHeight}px;
  letter-spacing: -0.01em;
`;

// 키 끝 숫자는 font-weight
const typography = {
  header: {
    h1: createFontStyle(28, 36, weight.semibold),
    h2: createFontStyle(22, 30, weight.semibold),
    h3: createFontStyle(20, 28, weight.semibold),
    h4: createFontStyle(18, 26, weight.semibold),
  },
  body: {
    xl500: createFontStyle(16, 24, weight.medium),
    xl600: createFontStyle(16, 24, weight.semibold),
    l400: createFontStyle(15, 22, weight.regular),
    l500: createFontStyle(15, 22, weight.medium),
    l600: createFontStyle(15, 22, weight.semibold),
    m400: createFontStyle(14, 20, weight.regular),
    m500: createFontStyle(14, 20, weight.medium),
    m600: createFontStyle(14, 20, weight.semibold),
    s400: createFontStyle(12, 16, weight.regular),
    s500: createFontStyle(12, 16, weight.medium),
    s600: createFontStyle(12, 16, weight.semibold),
    xs600: createFontStyle(11, 14, weight.semibold),
  },
} as const;

const layout = {
  maxWidth: '390px',
} as const;

export const theme = {
  colors,
  spacing,
  radius,
  dropShadow,
  typography,
  layout,
} as const;

export type Theme = typeof theme;
