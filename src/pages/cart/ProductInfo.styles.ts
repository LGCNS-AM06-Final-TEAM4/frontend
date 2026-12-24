import styled from 'styled-components';

export const Content = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  min-width: 0;
`;

export const NameRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Name = styled.p<{ $dimmed: boolean }>`
  ${({ theme }) => theme.typography.body.m500};
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: ${({ theme, $dimmed }) => ($dimmed ? theme.colors.grayScale.gy400 : theme.colors.grayScale.gy800)};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const BottomRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Price = styled.p`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const SoldOutBadge = styled.span`
  ${({ theme }) => theme.typography.body.s600};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 1.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: 0.375rem;
`;

export const SoldOutHint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;
