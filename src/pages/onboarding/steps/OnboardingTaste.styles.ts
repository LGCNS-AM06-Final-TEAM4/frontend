import styled from 'styled-components';

export const TasteGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const TasteCard = styled.button<{ $selected: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: flex-start;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16};
  overflow: hidden;
  text-align: left;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1);

  &::after {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    content: '';
    border: ${({ theme, $selected }) =>
      $selected ? `0.125rem solid ${theme.colors.primary.pp500}` : '0.125rem solid transparent'};
    border-radius: inherit;
    transition: border-color 150ms cubic-bezier(0.23, 1, 0.32, 1);
  }

  &:active {
    transform: scale(0.98);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &::after {
      transition: none;
    }
  }
`;

export const ImageBox = styled.div<{ $selected: boolean }>`
  position: relative;
  width: 100%;
  height: 5.25rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme, $selected }) => ($selected ? '0.875rem' : theme.radius.r8)};
`;

export const FoodImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
`;

export const CheckBadge = styled.span<{ $selected: boolean }>`
  position: absolute;
  top: ${({ theme }) => theme.spacing.s8};
  right: ${({ theme }) => theme.spacing.s8};
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme, $selected }) =>
    $selected ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
  transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1);

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const TasteLabel = styled.span<{ $selected: boolean }>`
  ${({ theme, $selected }) =>
    $selected ? theme.typography.body.l600 : theme.typography.body.l500};
  width: 100%;
  padding: 0 ${({ theme }) => theme.spacing.s4};
  overflow: hidden;
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.primary.pp500 : theme.colors.grayScale.gy800};
  text-overflow: ellipsis;
  white-space: nowrap;
`;
