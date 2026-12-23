import styled from 'styled-components';

export {
  Content,
  Description,
  Halo,
  Title,
  Wrapper,
} from '@/components/PageLoading/PageLoading.styles';

export const FallbackHeader = styled.header`
  display: flex;
  align-items: center;
  height: 3.5rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
`;

export const FallbackBackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  min-height: 2.75rem;
  margin-left: -0.625rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  touch-action: manipulation;
  user-select: none;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const Footer = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  padding: 0 ${({ theme }) => theme.spacing.s24}
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom, 0px));
`;
