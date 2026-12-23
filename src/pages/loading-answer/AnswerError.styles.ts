import styled from 'styled-components';

export { Description, Halo, Title } from '@/components/PageLoading/PageLoading.styles';

export const Content = styled.main<{ $offset: string }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  padding: ${({ $offset }) => $offset} ${({ theme }) => theme.spacing.s24} 0;
  text-align: center;
`;

export const PreservedInput = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16};
  text-align: left;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border: 1px solid #e6e8ec;
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const PreservedLabel = styled.p`
  ${({ theme }) => theme.typography.body.xs600};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const PreservedText = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  word-break: keep-all;
`;

export const Footer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-height: 8.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s24}
    max(${({ theme }) => theme.spacing.s24}, env(safe-area-inset-bottom));
`;
