import styled from 'styled-components';

export const Dots = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  justify-content: center;
`;

export const Dot = styled.span<{ $active: boolean }>`
  width: ${({ $active }) => ($active ? '1.125rem' : '0.375rem')};
  height: 0.375rem;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary.pp500 : theme.colors.grayScale.gy200};
  border-radius: 0.1875rem;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
