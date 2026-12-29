import { Link } from 'react-router';
import styled, { css } from 'styled-components';
import Skeleton from '@/components/Skeleton';
import { checkCircle, TACTILE_EASE } from '../Wishlist.styles';

export const CardItem = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  min-width: 0;
`;

export const MediaSlot = styled.div`
  position: relative;
  width: 100%;
`;

export const SelectCard = styled.button`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  min-width: 0;
  text-align: left;
  transition: transform 150ms ${TACTILE_EASE};

  &:disabled {
    cursor: default;
  }

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active:not(:disabled) {
      transform: none;
    }
  }
`;

export const ThumbnailFrame = styled.span<{ $selected: boolean }>`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};
  transform: scale(${({ $selected }) => ($selected ? 0.97 : 1)});
  transition:
    transform 150ms ${TACTILE_EASE},
    box-shadow 150ms ${TACTILE_EASE};

  &::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    border-radius: inherit;
    box-shadow: ${({ theme, $selected }) =>
      $selected
        ? `inset 0 0 0 2px ${theme.colors.primary.pp500}`
        : 'inset 0 0 0 1px rgb(17 17 17 / 6%)'};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
`;

export const Thumbnail = styled.img<{ $soldOut: boolean }>`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: ${({ $soldOut }) => ($soldOut ? 0.45 : 1)};
`;

export const ThumbnailPlaceholder = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  padding: ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  text-align: center;
  word-break: keep-all;
`;

export const SoldOutOverlay = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  background-color: ${({ theme }) => theme.colors.transparency.wt35};
`;

export const CartIconButton = styled.button`
  position: absolute;
  right: 0.625rem;
  bottom: 0.625rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  transition:
    transform 150ms ${TACTILE_EASE},
    background-color 150ms ${TACTILE_EASE};

  &::before {
    position: absolute;
    inset: -0.25rem;
    content: '';
  }

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  &:disabled {
    opacity: 0.5;
  }

  &:active:not(:disabled) {
    transform: scale(0.92);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not(:disabled) {
      background-color: ${({ theme }) => theme.colors.grayScale.gy50};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active:not(:disabled) {
      transform: none;
    }
  }
`;

export const CardCheck = styled.span<{ $checked: boolean }>`
  ${checkCircle};
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  z-index: 1;
  width: 1.625rem;
  height: 1.625rem;
  background-color: ${({ theme, $checked }) =>
    $checked ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
  transition: background-color 150ms ${TACTILE_EASE};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Info = styled.div<{ $soldOut: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;
  opacity: ${({ $soldOut }) => ($soldOut ? 0.45 : 1)};
`;

const productNameStyle = css`
  ${({ theme }) => theme.typography.body.l500};
  display: -webkit-box;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  overflow-wrap: anywhere;
  word-break: keep-all;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

export const ProductLink = styled(Link)`
  ${productNameStyle};

  &::after {
    position: absolute;
    inset: 0;
    z-index: 1;
    content: '';
    border-radius: ${({ theme }) => theme.radius.r12};
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const ProductName = styled.span`
  ${productNameStyle};
`;

export const PriceRow = styled.p`
  ${({ theme }) => theme.typography.body.xl600};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: baseline;
  color: ${({ theme }) => theme.colors.grayScale.black};
  font-variant-numeric: tabular-nums;
`;

export const DiscountRate = styled.em`
  font-style: normal;
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const PriceUnavailable = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SkeletonCard = styled.li`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const SkeletonThumbnail = styled.span`
  display: flex;
  aspect-ratio: 1 / 1;
`;

export const ThumbnailSkeleton = styled(Skeleton)`
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const SkeletonInfo = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const SkeletonPriceRow = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
`;
