import styled from 'styled-components';
import Skeleton from '@/components/Skeleton';

export const Stage = styled.div`
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  min-height: 22rem;
`;

export const CardSkeleton = styled(Skeleton)`
  flex: 1;
  width: 100%;
  border-radius: 1.75rem;
`;

export const RankSkeleton = styled(Skeleton)`
  position: absolute;
  top: 2.5rem;
  left: ${({ theme }) => theme.spacing.s16};
  border-radius: ${({ theme }) => theme.radius.r16};
  opacity: 0.7;
`;

export const DetailSkeleton = styled(Skeleton)`
  position: absolute;
  right: 0.625rem;
  bottom: 7.1875rem;
  opacity: 0.7;
`;

export const ActionsRow = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.spacing.s16};
  bottom: 0.625rem;
  left: ${({ theme }) => theme.spacing.s16};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.5rem;
  opacity: 0.7;
`;

export const CartSkeleton = styled(Skeleton)`
  flex: 1;
  min-width: 0;
  border-radius: 1.75rem;
`;
