import * as Dialog from '@radix-ui/react-dialog';
import styled from 'styled-components';
import { CenterSheetBase } from '@/components/CenterSheet';

export const Sheet = styled(CenterSheetBase)<{ $editing: boolean }>`
  gap: ${({ theme, $editing }) => ($editing ? theme.spacing.s16 : theme.spacing.s24)};
  align-items: stretch;
  min-height: ${({ $editing }) => ($editing ? '27.0625rem' : 'auto')};
  padding: ${({ theme }) => theme.spacing.s16};
`;

export const Header = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const HeaderText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
`;

export const Title = styled(Dialog.Title)`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled(Dialog.Description)`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SummaryList = styled.dl`
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const SummaryRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.25rem;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.grayScale.gy100};
  }
`;

export const SummaryLabel = styled.dt`
  ${({ theme }) => theme.typography.body.m400};
  flex: 1;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SummaryValue = styled.dd`
  ${({ theme }) => theme.typography.body.l600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const EditButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;

export const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const SectionLabel = styled.p<{ $weight?: 'medium' | 'semibold' }>`
  ${({ theme, $weight = 'semibold' }) =>
    $weight === 'medium' ? theme.typography.body.s500 : theme.typography.body.s600};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Hint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  margin-top: ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const EditableChip = styled.span`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  height: 2rem;
  padding: 0 ${({ theme }) => theme.spacing.s8} 0 0.75rem;
  color: ${({ theme }) => theme.colors.primary.pp500};
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const EditableChipLabel = styled.button`
  ${({ theme }) => theme.typography.body.s600};
  color: inherit;
  white-space: nowrap;
`;

export const RemoveButton = styled.button<{ $size?: 'S' | 'M' }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ $size = 'S' }) => ($size === 'M' ? '1.25rem' : '1rem')};
  height: ${({ $size = 'S' }) => ($size === 'M' ? '1.25rem' : '1rem')};
  color: inherit;

  svg {
    width: 100%;
    height: 100%;
  }
`;

export const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};

  & > :last-child {
    flex: 1;
  }
`;

export const EditTitleRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const BackButton = styled.button`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const EditContent = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
`;

export const InputBox = styled.label`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.25rem;
  padding: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r12};

  svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }
`;

export const Input = styled.input`
  ${({ theme }) => theme.typography.body.m400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background: none;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }
`;

export const InputUnit = styled.span`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const DishList = styled.ul`
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const DishRow = styled.li`
  ${({ theme }) => theme.typography.body.xl500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  span {
    flex: 1;
  }
`;
