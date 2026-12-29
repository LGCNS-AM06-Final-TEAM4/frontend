import styled, { css } from 'styled-components';

export const TACTILE_EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const TabBar = styled.div`
  display: flex;
  gap: 1.25rem;
  padding: 0 ${({ theme }) => theme.spacing.s24};
  overflow-x: auto;
  overscroll-behavior-x: contain;
  border-bottom: 1px solid ${({ theme }) => theme.colors.grayScale.gy200};
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const CategoryTab = styled.button<{ $active: boolean }>`
  ${({ theme, $active }) => ($active ? theme.typography.body.m600 : theme.typography.body.m500)};
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 2.75rem;
  padding: ${({ theme }) => theme.spacing.s8} 0;
  color: ${({ theme, $active }) =>
    $active ? theme.colors.grayScale.black : theme.colors.grayScale.gy600};
  white-space: nowrap;
  transition:
    color 150ms ${TACTILE_EASE},
    transform 150ms ${TACTILE_EASE};

  &::before {
    position: absolute;
    inset: 0 -0.5rem;
    content: '';
  }

  &::after {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    height: 2px;
    content: '';
    background-color: ${({ theme, $active }) =>
      $active ? theme.colors.grayScale.black : 'transparent'};
    transition: background-color 150ms ${TACTILE_EASE};
  }

  &:active {
    transform: scale(0.97);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.grayScale.black};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::after {
      transition: none;
    }

    &:active {
      transform: none;
    }
  }
`;

export const Content = styled.main<{ $editing: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    ${({ $editing }) =>
      $editing
        ? 'calc(6.25rem + max(1.75rem, env(safe-area-inset-bottom)))'
        : 'max(1.5rem, env(safe-area-inset-bottom))'};
`;

export const Toolbar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  justify-content: space-between;
  min-height: 1.5rem;
`;

export const Count = styled.p`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  font-variant-numeric: tabular-nums;
`;

const toolbarAction = css`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 1.5rem;
  transition: transform 150ms ${TACTILE_EASE};

  &::after {
    position: absolute;
    inset: -0.625rem -0.5rem;
    content: '';
  }

  &:active {
    transform: scale(0.96);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active {
      transform: none;
    }
  }
`;

export const EditButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  ${toolbarAction};
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.grayScale.black};
    }
  }
`;

export const DoneButton = styled.button`
  ${({ theme }) => theme.typography.body.m600};
  ${toolbarAction};
  color: ${({ theme }) => theme.colors.primary.pp500};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${({ theme }) => theme.colors.primary.pp700};
    }
  }
`;

export const SelectAll = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  ${toolbarAction};
  gap: ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  > span:last-child {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    font-variant-numeric: tabular-nums;
  }
`;

export const checkCircle = css`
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
  box-shadow: ${({ theme, $checked }) =>
    $checked
      ? 'none'
      : `${theme.dropShadow.ds100}, inset 0 0 0 1px ${theme.colors.grayScale.gy200}`};
  transition:
    background-color 150ms ${TACTILE_EASE},
    box-shadow 150ms ${TACTILE_EASE};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
  list-style: none;
`;

export const LoadMore = styled.div`
  min-height: 1px;
  padding-top: ${({ theme }) => theme.spacing.s8};
  text-align: center;
`;

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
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
