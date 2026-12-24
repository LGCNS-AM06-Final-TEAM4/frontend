import * as Dialog from '@radix-ui/react-dialog';
import styled from 'styled-components';

export const OverlayRoot = styled(Dialog.Content)`
  position: fixed;
  inset: 0;
  z-index: 300;

  &:focus {
    outline: none;
  }
`;

export const HiddenTitle = styled(Dialog.Title)`
  position: absolute;
  width: 0.0625rem;
  height: 0.0625rem;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export const MaskSvg = styled.svg`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`;

export const Ring = styled.div`
  position: fixed;
  pointer-events: none;
  border: 0.125rem dashed ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
`;
