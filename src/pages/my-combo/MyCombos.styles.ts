import { Link } from 'react-router';
import styled, { css } from 'styled-components';
import ComboImage from '@/components/ComboImage';
import Skeleton from '@/components/Skeleton';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.main<{ $editing: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    ${({ theme, $editing }) => ($editing ? '7.5rem' : theme.spacing.s24)};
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

export const Toolbar = styled.div<{ $editing: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $editing }) => ($editing ? 'space-between' : 'flex-end')};
  height: 1.375rem;
  margin: ${({ theme }) => theme.spacing.s8} 0;
`;

export const DraftNotice = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  margin-right: auto;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const EditButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const DoneButton = styled.button`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const SelectAll = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  > span:last-child {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }
`;

const checkCircle = css<{ $checked: boolean }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

export const SelectAllCheck = styled.span<{ $checked: boolean }>`
  ${checkCircle};
  width: 1.375rem;
  height: 1.375rem;
  background-color: ${({ theme, $checked }) =>
    $checked ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
`;

const cardLayout = css`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  text-align: left;
`;

export const Card = styled(Link)`
  ${cardLayout};
`;

export const SelectCard = styled.button`
  ${cardLayout};
`;

export const ThumbnailFrame = styled.span<{ $selected: boolean }>`
  position: relative;
  display: flex;
  transform: scale(${({ $selected }) => ($selected ? 0.96 : 1)});
  transition: transform 0.15s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const CardCheck = styled.span<{ $checked: boolean }>`
  ${checkCircle};
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  width: 1.625rem;
  height: 1.625rem;
  background-color: ${({ theme, $checked }) =>
    $checked ? theme.colors.primary.pp500 : theme.colors.transparency.bk32};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
  backdrop-filter: blur(0.25rem);
  transition: background-color 0.15s ease;

  svg {
    opacity: ${({ $checked }) => ($checked ? 1 : 0.6)};
    transition: opacity 0.15s ease;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    svg {
      transition: none;
    }
  }
`;

export const ExpiryChip = styled.span<{ $lastDay: boolean }>`
  ${({ theme }) => theme.typography.body.xs600};
  position: absolute;
  top: 0.625rem;
  left: 0.625rem;
  padding: 0.1875rem ${({ theme }) => theme.spacing.s8};
  color: ${({ theme, $lastDay }) =>
    $lastDay ? theme.colors.grayScale.gy800 : theme.colors.grayScale.white};
  background-color: ${({ theme, $lastDay }) =>
    $lastDay ? theme.colors.accent.lm : theme.colors.transparency.bk65};
  border-radius: ${({ theme }) => theme.radius.full};
  backdrop-filter: blur(0.25rem);
`;

export const Thumbnail = styled(ComboImage)`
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

  small {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy400};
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

export const ThumbnailSkeleton = styled(Skeleton)`
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const SkeletonInfo = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.1875rem;
  padding: 0 ${({ theme }) => theme.spacing.s4};
`;

export const Footer = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  padding: 2.75rem ${({ theme }) => theme.spacing.s24} max(1.75rem, env(safe-area-inset-bottom));
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    transparent,
    ${({ theme }) => theme.colors.grayScale.gy50} 40%
  );

  > button {
    flex: 1;
    pointer-events: auto;
  }
`;

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;
