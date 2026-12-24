import styled, { css } from 'styled-components';

export const DeckStage = styled.div`
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  min-height: 22rem;
  user-select: none;
`;

export const BehindSkeleton = styled.div`
  position: absolute;
  inset: 0.625rem 0.5rem -0.625rem;
  overflow: hidden;
  pointer-events: none;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: 1.75rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
  opacity: 0.9;
  transform: scale(0.97);
  transform-origin: center center;
`;

export const SkeletonBar = styled.div<{ $bottom: string; $right: string; $height: string }>`
  position: absolute;
  right: ${({ $right }) => $right};
  bottom: ${({ $bottom }) => $bottom};
  left: 5.85%;
  height: ${({ $height }) => $height};
  background-color: ${({ theme }) => theme.colors.grayScale.gy400};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const CardSurface = styled.article`
  position: relative;
  z-index: 2;
  flex: 1;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  touch-action: none;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: 1.75rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
  will-change: transform, opacity;
`;

export const CardPhoto = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  object-fit: cover;
`;

export const ImagePlaceholder = styled.div`
  ${({ theme }) => theme.typography.body.m500};
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 5rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  pointer-events: none;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
`;

export const PhotoProgress = styled.div`
  position: absolute;
  top: 0.75rem;
  right: ${({ theme }) => theme.spacing.s16};
  left: ${({ theme }) => theme.spacing.s16};
  z-index: 3;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  height: 0.1875rem;
  pointer-events: none;
`;

export const PhotoSegment = styled.span<{ $active: boolean }>`
  flex: 1;
  height: 0.1875rem;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.grayScale.white : theme.colors.transparency.wt40};
  border-radius: 0.125rem;
  transition: background-color 180ms ease;
`;

export const RankBadge = styled.div`
  position: absolute;
  top: 2.5rem;
  left: ${({ theme }) => theme.spacing.s16};
  z-index: 3;
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} 0.75rem;
  pointer-events: none;
  background-color: ${({ theme }) => theme.colors.transparency.bk32};
  border-radius: ${({ theme }) => theme.radius.r16};
  -webkit-backdrop-filter: blur(0.375rem);
  backdrop-filter: blur(0.375rem);
`;

export const RankLabel = styled.span`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.grayScale.white};
  white-space: nowrap;
`;

export const RankValue = styled.span`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.accent.lm};
  white-space: nowrap;
`;

export const WishButton = styled.button<{ $wished: boolean }>`
  position: absolute;
  top: 2.25rem;
  right: ${({ theme }) => theme.spacing.s16};
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  color: ${({ theme, $wished }) =>
    $wished ? theme.colors.status.rd : theme.colors.grayScale.white};
  touch-action: manipulation;
  border-radius: ${({ theme }) => theme.radius.full};
  filter: drop-shadow(0 0.0625rem 0.125rem rgb(0 0 0 / 28%));
  transition:
    transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1),
    color 160ms ease;

  &::before {
    position: absolute;
    inset: -0.25rem;
    content: '';
  }

  &:active {
    transform: scale(0.86);
  }
`;

export const BottomScrim = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: flex-start;
  justify-content: flex-end;
  padding: 4rem ${({ theme }) => theme.spacing.s24} 5.5rem;
  background-image: linear-gradient(
    180deg,
    rgb(17 17 17 / 0%) 0%,
    rgb(17 17 17 / 35%) 30%,
    rgb(17 17 17 / 65%) 60%,
    rgb(17 17 17 / 85%) 100%
  );
`;

export const InfoAreaButton = styled.button`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: flex-start;
  width: 100%;
  padding-right: 2.25rem;
  text-align: left;
  touch-action: manipulation;
`;

export const MetaRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const MetaText = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  white-space: nowrap;
`;

export const StarWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.875rem;
  height: 0.875rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const ProductName = styled.h2`
  ${({ theme }) => theme.typography.header.h2};
  width: 100%;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.white};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const PriceRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: baseline;
  white-space: nowrap;
`;

export const PriceStrong = styled.span`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const OriginalPrice = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.transparency.wt70};
  text-decoration: line-through;
`;

export const DetailArrowButton = styled.button`
  position: absolute;
  right: 0.625rem;
  bottom: 7.1875rem;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  touch-action: manipulation;
  filter: drop-shadow(0 0.0625rem 0.125rem rgb(0 0 0 / 35%));
  transition: transform 100ms ease-out;

  &:active {
    transform: scale(0.92);
  }
`;

const stampBase = css`
  ${({ theme }) => theme.typography.header.h2};
  position: absolute;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  white-space: nowrap;
  pointer-events: none;
  border-style: solid;
  border-width: 0.1875rem;
  border-radius: ${({ theme }) => theme.radius.r12};
  opacity: 0;
  will-change: transform, opacity;
`;

export const LikeStamp = styled.div`
  ${stampBase};
  top: 2.5rem;
  left: 2.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-color: ${({ theme }) => theme.colors.primary.pp500};
  transform: rotate(-14deg) scale(0.86);
`;

export const DislikeStamp = styled.div`
  ${stampBase};
  top: 2.5rem;
  right: 2.5rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-color: ${({ theme }) => theme.colors.grayScale.gy800};
  transform: rotate(14deg) scale(0.86);
`;

export const SkipStamp = styled.div`
  ${stampBase};
  top: 4.5rem;
  left: 50%;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.transparency.bk65};
  border-color: ${({ theme }) => theme.colors.grayScale.white};
  transform: translateX(-50%) scale(0.88);
`;

export const ActionsBar = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.spacing.s16};
  bottom: 0.625rem;
  left: ${({ theme }) => theme.spacing.s16};
  z-index: 5;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.5rem;
`;

export const CircleActionButton = styled.button<{ $dimmed?: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  touch-action: manipulation;
  background-color: ${({ theme }) => theme.colors.transparency.bk32};
  border-radius: 1.75rem;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.5 : 1)};
  -webkit-backdrop-filter: blur(0.375rem);
  backdrop-filter: blur(0.375rem);
  transition:
    transform 100ms ease-out,
    opacity 180ms ease;

  &:disabled {
    cursor: default;
  }

  &:active:not(:disabled) {
    transform: scale(0.92);
  }
`;

export const CartActionButton = styled.button`
  ${({ theme }) => theme.typography.body.xl500};
  display: inline-flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 3.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s24};
  color: ${({ theme }) => theme.colors.grayScale.white};
  white-space: nowrap;
  touch-action: manipulation;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 1.75rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  transition:
    transform 100ms ease-out,
    background-color 150ms ease;

  &:disabled {
    cursor: not-allowed;
    background-color: ${({ theme }) => theme.colors.grayScale.gy400};
    box-shadow: none;
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }
`;
