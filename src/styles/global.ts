import { createGlobalStyle } from 'styled-components';
import { fontFaces } from '@/styles/fonts';

export const GlobalStyle = createGlobalStyle`
  ${fontFaces}

  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    -webkit-text-size-adjust: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  body {
    min-height: 100dvh;
    font-family: Pretendard, -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Segoe UI', Roboto, sans-serif;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    background-color: ${({ theme }) => theme.colors.grayScale.gy50};
    -webkit-font-smoothing: antialiased;
    overscroll-behavior-y: none;
  }

  #root {
    min-height: 100dvh;
  }

  ul,
  ol {
    list-style: none;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    cursor: pointer;
  }

  input,
  textarea {
    font: inherit;
    color: inherit;
  }

  img,
  svg {
    display: block;
    max-width: 100%;
  }
`;
