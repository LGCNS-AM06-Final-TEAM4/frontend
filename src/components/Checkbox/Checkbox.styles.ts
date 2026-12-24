import styled from 'styled-components';

export const Checkbox = styled.button<{ $on: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme, $on }) =>
    $on ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  border: ${({ theme, $on }) => ($on ? 'none' : `0.0938rem solid ${theme.colors.grayScale.gy200}`)};
  border-radius: ${({ theme }) => theme.radius.r8};
  touch-action: manipulation;

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  &::after {
    position: absolute;
    inset: -0.625rem;
    content: '';
  }
`;

export const Partial = styled.span`
  width: 0.6875rem;
  height: 0.1375rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 0.0688rem;
`;
