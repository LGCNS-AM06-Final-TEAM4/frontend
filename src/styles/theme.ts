import { css } from 'styled-components';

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
    bk32: 'rgba(17, 17, 17, 0.32)',
    bk50: 'rgba(17, 17, 17, 0.5)',
    bk65: 'rgba(17, 17, 17, 0.65)',
    bk85: 'rgba(17, 17, 17, 0.85)',
    wt16: 'rgba(255, 255, 255, 0.16)',
    wt35: 'rgba(255, 255, 255, 0.35)',
    wt40: 'rgba(255, 255, 255, 0.4)',
    wt70: 'rgba(255, 255, 255, 0.7)',
    pp12: 'rgba(79, 70, 229, 0.12)',
    rd6: 'rgba(214, 59, 88, 0.06)',
    rd8: 'rgba(214, 59, 88, 0.08)',
  },
} as const;

const spacing = {
  s4: '0.25rem',
  s8: '0.5rem',
  s16: '1rem',
  s24: '1.5rem',
} as const;

const radius = {
  r4: '0.25rem',
  r8: '0.5rem',
  r12: '0.75rem',
  r16: '1rem',
  r24: '1.5rem',
  full: '999rem',
} as const;

const dropShadow = {
  ds100: '0 0.0625rem 0.25rem 0 rgba(31, 26, 77, 0.1)',
  ds200: '0 0.25rem 1rem 0 rgba(31, 26, 77, 0.06), 0 0.0625rem 0.1875rem 0 rgba(31, 26, 77, 0.04)',
  ds300: '0 0.5rem 1.5rem 0 rgba(26, 18, 64, 0.08)',
  ds400: '0 0.5rem 1.25rem 0 rgba(18, 18, 38, 0.22)',
  dsBrand: '0 0.375rem 1rem 0 rgba(79, 69, 229, 0.25)',
  dsFocus: '0 0 0.875rem 0 rgba(79, 69, 229, 0.22)',
} as const;

const weight = { regular: 400, medium: 500, semibold: 600 } as const;

const createFontStyle = (size: number, lineHeight: number, fontWeight: number) => css`
  font-size: ${size / 16}rem;
  font-weight: ${fontWeight};
  line-height: ${lineHeight / 16}rem;
  letter-spacing: -0.01em;
`;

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

export const theme = {
  colors,
  spacing,
  radius,
  dropShadow,
  typography,
} as const;

export type Theme = typeof theme;
