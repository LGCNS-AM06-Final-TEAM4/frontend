import * as Dialog from '@radix-ui/react-dialog';
import styled from 'styled-components';
import { centerDialog, dimOverlay } from '@/styles/overlay';

export const Overlay = styled(Dialog.Overlay)`
  ${dimOverlay};
`;

export const Content = styled(Dialog.Content)`
  ${centerDialog};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  align-items: center;
  width: calc(100% - 3rem);
  max-height: calc(100dvh - 3rem);
  padding: ${({ theme }) => theme.spacing.s24};
  overflow-y: auto;
`;

export const PageDots = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Dot = styled.span<{ $active: boolean }>`
  width: ${({ $active }) => ($active ? '1.125rem' : '0.375rem')};
  height: 0.375rem;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary.pp500 : theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  text-align: center;
`;

export const Title = styled(Dialog.Title)`
  ${({ theme }) => theme.typography.header.h3};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled(Dialog.Description)`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Actions = styled.div<{ $layout: 'row' | 'stack' }>`
  display: flex;
  flex-direction: ${({ $layout }) => ($layout === 'stack' ? 'column' : 'row')};
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;

  & > :last-child {
    flex: ${({ $layout }) => ($layout === 'row' ? 1 : 'initial')};
  }
`;
