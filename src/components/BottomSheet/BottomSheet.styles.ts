import styled from 'styled-components';
import { Drawer } from 'vaul';
import { dimOverlay } from '@/styles/overlay';

export const Overlay = styled(Drawer.Overlay)`
  ${dimOverlay};
`;

export const Content = styled(Drawer.Content)`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  max-height: 90dvh;
  padding-bottom: max(2.125rem, env(safe-area-inset-bottom));
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24} ${({ theme }) => theme.radius.r24} 0 0;

  &:focus {
    outline: none;
  }
`;

export const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
`;

export const Handle = styled.div`
  width: 2.5rem;
  height: 0.3125rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

export const Title = styled(Drawer.Title)`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const CloseButton = styled.button`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: 0 ${({ theme }) => theme.spacing.s24};
  overflow-y: auto;
`;

export const Description = styled(Drawer.Description)`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
