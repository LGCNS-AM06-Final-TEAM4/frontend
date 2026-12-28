import styled from 'styled-components';

export const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r16};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Label = styled.p`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Price = styled.p`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Slider = styled.div`
  position: relative;
  height: 1.75rem;
  padding: 0 0.8125rem;
`;

export const Track = styled.div`
  position: absolute;
  top: 0.6875rem;
  right: 0.8125rem;
  left: 0.8125rem;
  height: 0.375rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 0.1875rem;
`;

export const Active = styled.span`
  position: absolute;
  inset: 0 auto 0 0;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 0.1875rem;
  transition: width 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Stop = styled.span<{ $passed: boolean }>`
  position: absolute;
  top: 50%;
  width: 0.625rem;
  height: 0.625rem;
  background-color: ${({ theme, $passed }) =>
    $passed ? theme.colors.primary.pp500 : theme.colors.grayScale.white};
  border: ${({ theme, $passed }) =>
    $passed ? 'none' : `0.125rem solid ${theme.colors.grayScale.gy200}`};
  border-radius: ${({ theme }) => theme.radius.full};
  transform: translate(-50%, -50%);
`;

export const Handle = styled.span`
  position: absolute;
  top: 50%;
  width: 1.625rem;
  height: 1.625rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border: 0.1875rem solid ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
  transition: left 0.2s ease;
  transform: translate(-50%, -50%);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Range = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
  opacity: 0;
  touch-action: pan-y;

  &:disabled {
    cursor: default;
  }

  &:focus-visible + * {
    outline: none;
  }
`;

export const Scale = styled.div`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  justify-content: space-between;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Reason = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Bubble = styled.p`
  ${({ theme }) => theme.typography.body.s500};
  padding: 0.5625rem 0.75rem;
  color: ${({ theme }) => theme.colors.primary.pp500};
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.r4} 0.75rem 0.75rem;
`;
