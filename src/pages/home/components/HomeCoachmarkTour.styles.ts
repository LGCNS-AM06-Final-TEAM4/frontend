import styled, { css } from 'styled-components';

type Placement = 'above' | 'below';
type Align = 'start' | 'center' | 'end';

export const SwipeGuideWrap = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  width: calc(100% - 3rem);
  max-width: 21.375rem;
  pointer-events: none;
  transform: translate(-50%, -56%);
`;

export const GuideTitle = styled.p`
  ${({ theme }) => theme.typography.header.h3};
  color: ${({ theme }) => theme.colors.grayScale.white};
  text-align: center;
  white-space: nowrap;
`;

export const GestureStage = styled.div`
  position: relative;
  width: 21.375rem;
  height: 15.5rem;
`;

/* H-U2d-1 시안: 터치 포인트가 좌우 화살표 축보다 약 26px 아래에 위치 */
export const TouchPointImg = styled.img`
  position: absolute;
  top: 9.75rem;
  left: 50%;
  width: 3rem;
  height: 3rem;
  transform: translateX(-50%);
`;

export const ArrowUpImg = styled.img`
  position: absolute;
  top: 2.35rem;
  left: 50%;
  width: 0.875rem;
  height: 5rem;
  transform: translateX(-50%);
`;

export const ArrowLeftImg = styled.img`
  position: absolute;
  top: 8.125rem;
  right: calc(50% + 2.125rem);
  width: 6.125rem;
  height: 0.75rem;
`;

export const ArrowRightImg = styled.img`
  position: absolute;
  top: 8.125rem;
  left: calc(50% + 2.125rem);
  width: 6.125rem;
  height: 0.75rem;
`;

const guideLabelBase = css`
  ${({ theme }) => theme.typography.body.m600};
  position: absolute;
  color: ${({ theme }) => theme.colors.accent.lm};
  white-space: nowrap;
  filter: drop-shadow(0 0.0625rem 0.1875rem rgb(0 0 0 / 50%));
`;

export const UpLabel = styled.span`
  ${guideLabelBase};
  top: 0.375rem;
  left: 50%;
  transform: translateX(-50%);
`;

export const LeftLabel = styled.span`
  ${guideLabelBase};
  top: 9.25rem;
  left: 0.5rem;
`;

export const RightLabel = styled.span`
  ${guideLabelBase};
  top: 9.25rem;
  right: 0.25rem;
`;

const alignStyles: Record<Align, ReturnType<typeof css>> = {
  start: css`
    align-items: flex-start;
    transform: translateX(-0.1875rem);
  `,
  center: css`
    align-items: center;
    transform: translateX(-50%);
  `,
  end: css`
    align-items: flex-end;
    transform: translateX(calc(-100% + 0.1875rem));
  `,
};

export const PointerLabel = styled.div<{ $align: Align }>`
  position: fixed;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  pointer-events: none;
  filter: drop-shadow(0 0.0625rem 0.1875rem rgb(0 0 0 / 45%));
  ${({ $align }) => alignStyles[$align]};
`;

export const PointerText = styled.p`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  white-space: nowrap;
`;

export const Lead = styled.span`
  ${({ theme }) => theme.typography.body.l500};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const Keyword = styled.span`
  ${({ theme }) => theme.typography.body.l600};
  color: ${({ theme }) => theme.colors.accent.lm};
`;

export const PointerStem = styled.span<{ $placement: Placement; $lineHeight: string }>`
  display: flex;
  flex-direction: ${({ $placement }) => ($placement === 'above' ? 'column' : 'column-reverse')};
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  width: 0.375rem;

  &::before {
    height: ${({ $lineHeight }) => $lineHeight};
    content: '';
    border-left: 0.125rem dashed ${({ theme }) => theme.colors.grayScale.white};
  }

  &::after {
    width: 0.375rem;
    height: 0.375rem;
    content: '';
    background-color: ${({ theme }) => theme.colors.grayScale.white};
    border-radius: ${({ theme }) => theme.radius.full};
  }
`;

export const Nav = styled.div`
  position: fixed;
  right: ${({ theme }) => theme.spacing.s24};
  bottom: calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom));
  left: ${({ theme }) => theme.spacing.s24};
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3rem;
`;

export const StepText = styled.span`
  ${({ theme }) => theme.typography.body.l500};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const NavActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
`;

export const NextButtonWrap = styled.div`
  width: 7.5rem;
`;
