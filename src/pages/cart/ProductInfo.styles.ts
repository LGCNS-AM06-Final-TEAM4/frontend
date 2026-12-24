import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Thumb = styled.span<{ $size: string; $dimmed?: boolean }>`
  display: block;
  flex-shrink: 0;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r16};
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const RemoveButton = styled(IconButton)`
  position: relative;
  width: 1.125rem;
  height: 1.125rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  path {
    stroke-width: 2;
  }

  &::after {
    position: absolute;
    inset: -0.625rem -0.8125rem;
    content: '';
  }
`;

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
