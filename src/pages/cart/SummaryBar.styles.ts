import styled from 'styled-components';

export const Bar = styled.div<{ $hidden: boolean }>`
  position: fixed;
  bottom: max(${({ theme }) => theme.spacing.s16}, env(safe-area-inset-bottom));
  right: ${({ theme }) => theme.spacing.s16};
  left: ${({ theme }) => theme.spacing.s16};
  z-index: 9;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  height: 4.75rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s8}
    ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
  pointer-events: ${({ $hidden }) => ($hidden ? 'none' : 'auto')};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
  transform: translateY(${({ $hidden }) => ($hidden ? '1rem' : 0)});

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  > button {
    flex: 1;
    min-width: 0;
  }
`;

export const Sum = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
`;
