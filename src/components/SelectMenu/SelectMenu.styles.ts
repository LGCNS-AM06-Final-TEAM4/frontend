import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import styled from 'styled-components';
import { fadeIn } from '@/styles/overlay';

export const Content = styled(DropdownMenu.Content)`
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 10rem;
  padding: ${({ theme }) => theme.spacing.s8};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
  animation: ${fadeIn} 0.15s ease;
`;

export const Item = styled(DropdownMenu.RadioItem)`
  ${({ theme }) => theme.typography.body.m400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: space-between;
  height: 2.75rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  cursor: pointer;
  border-radius: 0.625rem;
  outline: none;

  &[data-highlighted] {
    background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  }

  &[data-state='checked'] {
    ${({ theme }) => theme.typography.body.m500};
    color: ${({ theme }) => theme.colors.primary.pp500};
    background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  }

  &[data-state='checked'][data-highlighted] {
    box-shadow: inset 0 0 0 0.125rem ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Check = styled.span`
  display: inline-flex;

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
`;
