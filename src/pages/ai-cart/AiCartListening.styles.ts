import styled, { css } from 'styled-components';
import MoleSticker from '@/components/MoleSticker';

const LISTENING_GRADIENT = `linear-gradient(
  180deg,
  rgb(79 70 229 / 0%) 40%,
  rgb(79 70 229 / 7%) 80%,
  rgb(79 70 229 / 16%) 100%
)`;

export const Page = styled.main<{ $tinted: boolean }>`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  background-image: ${({ $tinted }) => ($tinted ? LISTENING_GRADIENT : 'none')};
`;

export const Status = styled.header`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 0;
`;

export const MoleBox = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 2.7872rem;
  height: 2.4028rem;
`;

export const Mole = styled(MoleSticker)`
  position: absolute;
  top: -0.0763rem;
  left: -0.0964rem;
`;

export const StatusTitle = styled.h1`
  ${({ theme }) => theme.typography.body.xl500};
  flex: 1;
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const CloseButton = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.375rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const Content = styled.section<{ $centered: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 3.5rem ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};

  ${({ $centered, theme }) =>
    $centered &&
    css`
      gap: 7.1875rem;
      justify-content: center;
      padding-top: ${theme.spacing.s24};
    `};
`;

export const Transcript = styled.p<{ $muted?: boolean }>`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme, $muted }) =>
    $muted ? theme.colors.grayScale.gy800 : theme.colors.grayScale.black};
  word-break: keep-all;
`;

export const Interim = styled.span`
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Hint = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  margin-top: ${({ theme }) => theme.spacing.s16};
`;

export const HintLabel = styled.p`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const HintChips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const ThinkingOrb = styled.img`
  align-self: center;
  width: 20rem;
  height: 20rem;
  mix-blend-mode: darken;
`;

export const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  align-items: center;
  padding: 0 ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24};
`;

export const OrbStack = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12.5rem;
  height: 12.5rem;
  margin-bottom: -1rem;
`;

export const ListeningOrb = styled.img`
  position: absolute;
  width: 7rem;
  height: 7rem;
  pointer-events: none;
  transition: transform 0.1s linear;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const VoiceAction = styled.button<{ $withOrb?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $withOrb }) => ($withOrb ? 0 : theme.spacing.s8)};
  align-items: center;
`;

export const VoiceCircle = styled.span`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4.75rem;
  height: 4.75rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme }) => theme.dropShadow.dsBrand};

  svg {
    width: 1.2109rem;
    height: 1.5234rem;
  }
`;

export const StopSquare = styled.span`
  width: 1.375rem;
  height: 1.375rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 0.3125rem;
`;

export const VoiceLabel = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const ThinkingHint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  padding-top: ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;
