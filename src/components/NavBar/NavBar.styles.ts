import { NavLink } from 'react-router';
import styled, { css, keyframes } from 'styled-components';
import CountBadge from '@/components/CountBadge';

const opaqueFallback = css`
  @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    background-color: ${({ theme }) => theme.colors.grayScale.white};
    background-image: none;
    border-color: ${({ theme }) => theme.colors.grayScale.gy200};
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
`;

export const Wrapper = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 10;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24} 1.75rem;
  transition: transform 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &::before {
    position: absolute;
    inset: -1.5rem 0 0;
    z-index: -1;
    pointer-events: none;
    content: '';
    background: linear-gradient(
      to bottom,
      transparent,
      color-mix(in srgb, ${({ theme }) => theme.colors.grayScale.white} 70%, transparent)
    );
    -webkit-backdrop-filter: blur(0.25rem);
    backdrop-filter: blur(0.25rem);
    -webkit-mask-image: linear-gradient(to bottom, transparent, #000 60%);
    mask-image: linear-gradient(to bottom, transparent, #000 60%);
  }
`;

export const Pill = styled.nav`
  position: relative;
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8};
  background-color: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.grayScale.white} 72%,
    transparent
  );
  background-image: linear-gradient(
    180deg,
    color-mix(in srgb, ${({ theme }) => theme.colors.grayScale.white} 40%, transparent),
    transparent 60%
  );
  border: 0.0625rem solid
    color-mix(in srgb, ${({ theme }) => theme.colors.grayScale.white} 70%, transparent);
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow:
    0 0.5rem 1.75rem 0 rgb(26 18 64 / 12%),
    inset 0 0.0625rem 0 rgb(255 255 255 / 80%),
    inset 0 -0.0625rem 0 rgb(26 18 64 / 4%);
  -webkit-backdrop-filter: blur(1.25rem) saturate(180%);
  backdrop-filter: blur(1.25rem) saturate(180%);

  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    background-color: ${({ theme }) => theme.colors.grayScale.white};
  }

  ${opaqueFallback};
`;

export const Tab = styled(NavLink)`
  ${({ theme }) => theme.typography.body.s400};
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} 0;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  white-space: nowrap;
  transition:
    color 0.3s ease,
    transform 0.15s ease;

  &.active {
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  /* 누르는 동안 살짝 눌리는 반응 */
  &:active {
    transform: scale(0.94);
  }

  @media (prefers-contrast: more) {
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }
`;

export const Indicator = styled.span<{ $index: number; $count: number }>`
  position: absolute;
  top: ${({ theme }) => theme.spacing.s8};
  bottom: ${({ theme }) => theme.spacing.s8};
  left: ${({ theme }) => theme.spacing.s8};
  width: calc((100% - ${({ theme }) => theme.spacing.s8} * 2) / ${({ $count }) => $count});
  pointer-events: none;
  opacity: ${({ $index }) => ($index < 0 ? 0 : 1)};
  transition:
    transform 0.45s cubic-bezier(0.34, 1.36, 0.64, 1),
    opacity 0.2s ease;
  transform: translateX(${({ $index }) => Math.max($index, 0) * 100}%);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const stretch = keyframes`
  0% { transform: scale(1, 1); }
  40% { transform: scale(1.2, 0.9); }
  100% { transform: scale(1, 1); }
`;

export const Blob = styled.span<{ $stretch: boolean }>`
  position: absolute;
  inset: 0;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.full};
  ${({ $stretch }) =>
    $stretch &&
    css`
      animation: ${stretch} 0.45s ease-out;
    `};

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const IconBox = styled.span`
  position: relative;
  display: inline-flex;

  svg {
    width: 1.375rem;
    height: 1.375rem;
  }
`;

// Figma 위치값: 아이콘 기준 left 9.08 · top -5 (오른쪽 위에 걸침)
export const Badge = styled(CountBadge)`
  position: absolute;
  top: -0.3125rem;
  left: 0.5625rem;
`;
