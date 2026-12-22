import styled, { css } from 'styled-components';
import Card from '@/components/Card';

export const PersonaGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const PersonaCard = styled.button<{ $selected: boolean; $wide: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  width: 100%;
  height: ${({ $wide }) => ($wide ? '6rem' : '8.5rem')};
  padding: ${({ theme }) => theme.spacing.s8} 0.75rem;
  overflow: hidden;
  text-align: left;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: 1.25rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1);

  ${({ $wide }) =>
    $wide &&
    css`
      grid-column: 1 / -1;
    `};

  &::after {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    content: '';
    border: ${({ theme, $selected }) =>
      $selected ? `0.1875rem solid ${theme.colors.primary.pp500}` : '0.1875rem solid transparent'};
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

export const PersonaImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
`;

export const PersonaScrim = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 6.375rem;
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    rgb(17 17 17 / 0%) 0%,
    rgb(17 17 17 / 45%) 45%,
    rgb(17 17 17 / 82%) 100%
  );
`;

export const CheckBadge = styled.span`
  position: absolute;
  top: 0.625rem;
  right: 0.625rem;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 1.05rem;
    height: 1.05rem;
  }
`;

export const PersonaText = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  width: 100%;
  color: ${({ theme }) => theme.colors.grayScale.white};
  text-shadow: 0 0.0625rem 0.25rem rgb(0 0 0 / 35%);
`;

export const PersonaLabel = styled.span`
  ${({ theme }) => theme.typography.body.xl600};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const PersonaDescription = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const OccasionCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const OccasionHeader = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const OccasionTitle = styled.h2`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const RequiredBadge = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const HelperText = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
