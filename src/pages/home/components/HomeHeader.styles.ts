import styled, { css } from 'styled-components';
import CountBadge from '@/components/CountBadge';

export const Header = styled.header`
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24} 0.75rem;
`;

export const BrandRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

export const Logo = styled.img`
  width: auto;
  height: 1.5rem;
`;

export const TopActions = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
`;

const iconButtonBase = css`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  touch-action: manipulation;
  user-select: none;
  border-radius: ${({ theme }) => theme.radius.full};
  transition:
    transform 100ms ease-out,
    background-color 150ms ease,
    color 150ms ease;

  &::before {
    position: absolute;
    inset: -0.25rem;
    content: '';
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    cursor: not-allowed;
  }

  &:active:not(:disabled) {
    transform: scale(0.94);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not(:disabled) {
      background-color: ${({ theme }) => theme.colors.grayScale.gy100};
    }
  }
`;

export const HeaderIconButton = styled.button`
  ${iconButtonBase};
  width: 2.5rem;
  height: 2.5rem;
`;

export const IconBadgeWrap = styled.span`
  position: relative;
  display: inline-flex;
  width: 1.5rem;
  height: 1.5rem;
`;

export const WishBadge = styled(CountBadge)`
  position: absolute;
  top: -0.3125rem;
  left: 0.9375rem;
`;

export const FilterRow = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 2.375rem;
`;

export const CategoryButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  position: relative;
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  max-width: 8rem;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s8}
    ${({ theme }) => theme.spacing.s8} 0.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  touch-action: manipulation;
  user-select: none;
  border-radius: 1.125rem;
  transition:
    transform 100ms ease-out,
    background-color 150ms ease;

  &::before {
    position: absolute;
    inset: -0.25rem 0;
    content: '';
  }

  &:active {
    transform: scale(0.96);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      background-color: ${({ theme }) => theme.colors.grayScale.gy100};
    }
  }
`;

export const CategoryLabel = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const CategoryChevron = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.2rem;
  height: 1.2rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  transform: rotate(90deg);

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

export const RightControls = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
`;

export const SortToggle = styled.div`
  display: inline-flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s4};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const SegmentButton = styled.button<{
  $selected: boolean;
  $accent?: boolean;
  $locked?: boolean;
}>`
  ${({ theme, $selected }) =>
    $selected ? theme.typography.body.m600 : theme.typography.body.m500};
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 4.375rem;
  height: 1.875rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme, $selected, $accent, $locked }) => {
    if ($locked) return theme.colors.grayScale.gy400;
    if ($selected && $accent) return theme.colors.primary.pp500;
    if ($selected) return theme.colors.grayScale.gy800;
    return theme.colors.grayScale.gy600;
  }};
  white-space: nowrap;
  touch-action: manipulation;
  user-select: none;
  background-color: ${({ theme, $selected }) =>
    $selected ? theme.colors.grayScale.white : 'transparent'};
  border-radius: 0.9375rem;
  box-shadow: ${({ theme, $selected }) => ($selected ? theme.dropShadow.ds100 : 'none')};
  transition:
    background-color 180ms ease,
    color 180ms ease,
    box-shadow 180ms ease,
    transform 100ms ease-out;

  &::before {
    position: absolute;
    inset: -0.4375rem 0;
    content: '';
  }

  &:active {
    transform: scale(0.96);
  }
`;

export const ViewToggleButton = styled.button`
  ${iconButtonBase};
  width: 2.25rem;
  height: 2.25rem;

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const ViewToggleSpacer = styled.span`
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
`;

export const LockTooltip = styled.div`
  position: absolute;
  top: calc(100% + 0.375rem);
  right: 1.25rem;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 14.625rem;
  padding: 0.75rem ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const TooltipCaret = styled.span`
  position: absolute;
  top: -0.375rem;
  right: 2.5625rem;
  width: 1rem;
  height: 0.375rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
`;

export const TooltipMessage = styled.p`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.white};
  white-space: nowrap;
`;

export const TooltipProgressRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
`;

export const ProgressTrack = styled.div`
  position: relative;
  flex: 1;
  height: 0.3125rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 0.1875rem;
`;

export const ProgressFill = styled.div<{ $percent: number }>`
  position: absolute;
  inset: 0 auto 0 0;
  width: ${({ $percent }) => `${$percent}%`};
  background-color: ${({ theme }) => theme.colors.accent.lm};
  border-radius: 0.1875rem;
  transition: width 220ms ease-out;
`;

export const ProgressCount = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.accent.lm};
  white-space: nowrap;
`;
