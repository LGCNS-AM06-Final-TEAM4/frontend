import styled from 'styled-components';

export const Bubble = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 17.625rem;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r16};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Caret = styled.span`
  position: absolute;
  top: -0.4375rem;
  right: 1.75rem;
  width: 1rem;
  height: 0.4375rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
`;

export const Title = styled.p`
  ${({ theme }) => theme.typography.body.xl600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Body = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  white-space: pre-line;
`;

export const Foot = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  justify-content: flex-end;
  padding-top: ${({ theme }) => theme.spacing.s8};
`;

export const Step = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  flex: 1;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;
