import styled, { css, keyframes } from 'styled-components';
import Skeleton from '@/components/Skeleton';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Header = styled.header`
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s16};
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Content = styled.div<{ $fadeIn?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 6.25rem;
  ${({ $fadeIn }) =>
    $fadeIn &&
    css`
      animation: ${fadeIn} 0.2s ease;

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `};
`;

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;

export const SelectBar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s4} 0;
`;

export const SelectLabel = styled.span`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const SelectCount = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Spacer = styled.span`
  flex: 1;
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
`;

export const Heading = styled.h2`
  ${({ theme }) => theme.typography.header.h4};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const HeadingCount = styled.span`
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const SumCount = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SumPrice = styled.span`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Divider = styled.hr`
  height: 0.0625rem;
  margin: ${({ theme }) => theme.spacing.s8} 0;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border: none;
`;

const skeletonCard = css`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const SkeletonCard = styled.div`
  ${skeletonCard};
  gap: 0.75rem;
`;

export const SkeletonItemCard = styled.div`
  ${skeletonCard};
  gap: ${({ theme }) => theme.spacing.s16};
`;

export const SkeletonThumbs = styled.div`
  display: flex;

  > :not(:last-child) {
    margin-right: -1rem;
  }
`;

export const SkeletonText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;
`;

export const SkeletonItemContent = styled(SkeletonText)`
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const SkeletonRow = styled.div<{ $between?: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: ${({ $between }) => ($between ? 'space-between' : 'flex-start')};
`;

export const FlexSkeleton = styled(Skeleton)`
  flex: 1;
  min-width: 0;
`;
