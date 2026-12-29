import { Link } from 'react-router';
import styled from 'styled-components';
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
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s24};
`;

export const TabList = styled.div`
  display: flex;
  border-bottom: 1px solid ${({ theme }) => theme.colors.grayScale.gy200};
`;

export const Tab = styled.button<{ $active: boolean }>`
  ${({ theme, $active }) => ($active ? theme.typography.body.m600 : theme.typography.body.m500)};
  flex: 1;
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.s8} 0;
  margin-bottom: -1px;
  color: ${({ theme, $active }) =>
    $active ? theme.colors.grayScale.gy800 : theme.colors.grayScale.gy600};
  border-bottom: 2px solid
    ${({ theme, $active }) => ($active ? theme.colors.grayScale.gy800 : 'transparent')};
`;

export const Panel = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
`;

export const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Thumbnail = styled.img`
  width: 100%;
  aspect-ratio: 163 / 122;
  object-fit: cover;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Info = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.1875rem;
  min-width: 0;
  padding: 0 ${({ theme }) => theme.spacing.s4};

  strong {
    ${({ theme }) => theme.typography.body.l600};
    overflow: hidden;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
    white-space: pre;
  }
`;

export const SkeletonCard = styled.li`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const SkeletonThumbnail = styled.span`
  display: flex;
  aspect-ratio: 163 / 122;
`;

// 공통 Skeleton box는 r16이라 카드 이미지에 맞춰 r12로 덮어씀
export const ThumbnailSkeleton = styled(Skeleton)`
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const SkeletonInfo = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.1875rem;
  padding: 0 ${({ theme }) => theme.spacing.s4};
`;

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;
