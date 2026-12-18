import styled from 'styled-components';

export const TextButton = styled.button<{ $tone: 'onLight' | 'onDark' }>`
  ${({ theme }) => theme.typography.body.s500};
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
  padding: ${({ theme }) => theme.spacing.s4};
  color: ${({ theme, $tone }) =>
    $tone === 'onDark' ? theme.colors.grayScale.gy200 : theme.colors.grayScale.gy400};
  text-decoration: underline;
  text-underline-position: from-font;
`;
