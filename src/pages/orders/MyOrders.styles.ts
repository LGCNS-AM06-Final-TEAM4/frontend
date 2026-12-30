import styled from 'styled-components';
import ComboImage from '@/components/ComboImage';
import Skeleton from '@/components/Skeleton';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s24};
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const DateHeader = styled.h2`
  ${({ theme }) => theme.typography.header.h4};
  display: flex;
  align-items: center;
  min-height: 1.625rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.25rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Status = styled.p`
  ${({ theme }) => theme.typography.body.xl600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Body = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  min-width: 0;
`;

export const Thumbnail = styled(ComboImage)`
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  object-fit: cover;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;

  h3 {
    ${({ theme }) => theme.typography.body.xl600};
    overflow: hidden;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  p {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const SkeletonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const SkeletonText = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
`;

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;

export const End = styled.div`
  height: 1px;
`;

export const ThumbnailSkeleton = styled(Skeleton)`
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;

  > button:first-child {
    flex: 1;
  }
`;

export const ReorderButton = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r12};

  &[aria-disabled='true'] {
    cursor: progress;
  }

  svg {
    width: 1.375rem;
    height: 1.375rem;
  }
`;

export const ReorderSkeleton = styled(Skeleton)`
  border-radius: ${({ theme }) => theme.radius.r12};
`;
