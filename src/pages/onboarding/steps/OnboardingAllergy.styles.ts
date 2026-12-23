import styled from 'styled-components';
import Card from '@/components/Card';

export const SearchBox = styled.div<{ $filled: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme, $filled }) => ($filled ? theme.dropShadow.ds200 : theme.dropShadow.ds100)};
  transition: box-shadow 150ms ease-out;

  &:focus-within {
    box-shadow: ${({ theme }) => theme.dropShadow.dsFocus};
  }
`;

export const SearchIconBox = styled.span<{ $active: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme, $active }) =>
    $active ? theme.colors.grayScale.gy600 : theme.colors.grayScale.gy400};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const SearchInput = styled.input`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background: transparent;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &::-webkit-search-cancel-button {
    appearance: none;
  }
`;

export const ClearButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  margin-right: -0.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  &:active {
    opacity: 0.65;
  }
`;

export const ResultCount = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const AccordionButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  align-self: flex-start;
  height: 3rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;

  &:active {
    opacity: 0.7;
  }
`;

export const Chevron = styled.span<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  transform: rotate(${({ $open }) => ($open ? '90deg' : '-90deg')});
  transition: transform 200ms ease-out;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Divider = styled.hr`
  width: 100%;
  height: 1.0625rem;
  background: linear-gradient(
    to bottom,
    transparent calc(50% - 0.0313rem),
    ${({ theme }) => theme.colors.grayScale.gy200} calc(50% - 0.0313rem),
    ${({ theme }) => theme.colors.grayScale.gy200} calc(50% + 0.0313rem),
    transparent calc(50% + 0.0313rem)
  );
  border: none;
`;

export const DirectInputSection = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const DirectInputLabel = styled.label`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const DirectInputRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
`;

export const DirectInput = styled.input`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border: none;
  border-radius: ${({ theme }) => theme.radius.r24};
  outline: none;
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &:focus {
    box-shadow: ${({ theme }) => theme.dropShadow.dsFocus};
  }
`;

export const AddButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.primary.pp500};
  white-space: nowrap;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.r24};
  transition: transform 120ms ease-out;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const NoAllergyButton = styled.button<{ $dimmed: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s4} 0;
  text-align: left;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.5 : 1)};
  transition: opacity 150ms ease-out;
`;

export const CheckboxBox = styled.span<{ $checked: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme, $checked }) =>
    $checked ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  border: ${({ theme, $checked }) =>
    $checked ? 'none' : `0.0938rem solid ${theme.colors.grayScale.gy200}`};
  border-radius: ${({ theme }) => theme.radius.r8};

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
`;

export const NoAllergyLabel = styled.span`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const SummaryCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const SummaryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

export const SummaryTitle = styled.h2`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const ResetButton = styled.button`
  ${({ theme }) => theme.typography.body.s400};
  padding: ${({ theme }) => theme.spacing.s4};
  margin: -${({ theme }) => theme.spacing.s4};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    cursor: default;
  }
`;

export const SummaryEmpty = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SelectedChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;
