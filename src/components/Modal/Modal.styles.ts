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
  width: 18.75rem;
  max-width: 90%;
  max-height: 90dvh;
  padding: 1.75rem ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24};
  overflow-y: auto;
  text-align: center;
`;

export const IllustrationSpacer = styled.div`
  width: 0.0625rem;
  height: ${({ theme }) => theme.spacing.s4};
`;

export const Title = styled(Dialog.Title)`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled(Dialog.Description)`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  white-space: pre-line;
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
