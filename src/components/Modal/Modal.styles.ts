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
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: min(18.75rem, calc(100% - 2rem));
  padding: 1.75rem ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24};
  text-align: center;
`;

export const Title = styled(Dialog.Title)`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled(Dialog.Description)`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Buttons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  padding-top: ${({ theme }) => theme.spacing.s24};

  & > * {
    flex: 1;
  }
`;
