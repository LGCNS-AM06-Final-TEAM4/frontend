import styled from 'styled-components';

// Sign in with Google Light 브랜드 가이드 전용 텍스트 색상
const GOOGLE_BUTTON_TEXT = '#1F1F1F';

export const Page = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  /* Layout 안전 영역 패딩 위로 그라데이션이 화면 끝까지 채워지도록 보정 */
  margin: calc(-1 * env(safe-area-inset-top)) calc(-1 * env(safe-area-inset-right))
    calc(-1 * env(safe-area-inset-bottom)) calc(-1 * env(safe-area-inset-left));
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
    env(safe-area-inset-left);
  background: linear-gradient(
    180deg,
    rgb(229 255 18 / 20%) 0%,
    rgb(238 237 253 / 20%) 55.172%,
    rgb(79 70 229 / 20%) 99.038%
  );
`;

export const Hero = styled.section`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;

  /* Design v 2.3 A-01: 390x844 기준 padding-top 225px 상한 유지, 225:148 비율로 소형 화면 스크롤 방지 */
  padding: clamp(
      1.5rem,
      calc((100dvh - 23.125rem - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * 0.603),
      14.0625rem
    )
    ${({ theme }) => theme.spacing.s24} 0;
`;

export const BrandLogo = styled.img`
  width: 9.375rem;
  height: auto;
`;
export const Tagline = styled.p`
  ${({ theme }) => theme.typography.body.xl500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  text-align: center;
`;
export const ButtonGroup = styled.div`
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  width: 100%;

  /* Design v 2.3 A-01: ButtonGroup 중앙 정렬 기준 하단 여백 148px 상한 유지, 최소 간격 s16 확보 */
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    clamp(
      1.5rem,
      calc((100dvh - 23.125rem - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * 0.397),
      9.25rem
    );
`;

export const GoogleButton = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 21.375rem;
  height: 3.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${GOOGLE_BUTTON_TEXT};
  white-space: nowrap;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  transition:
    transform 100ms ease-out,
    background-color 100ms ease-out;

  &:focus-visible {
    outline: 0.125rem solid ${({ theme }) => theme.colors.primary.pp500};
    outline-offset: 0.125rem;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  &:active:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.grayScale.gy50};
    transform: scale(0.98);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not(:disabled) {
      background-color: ${({ theme }) => theme.colors.grayScale.gy50};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active:not(:disabled) {
      transform: none;
    }
  }
`;

export const GoogleIcon = styled.img`
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
`;
