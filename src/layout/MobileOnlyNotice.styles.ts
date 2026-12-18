import styled from 'styled-components';

export const Wrapper = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: ${({ theme }) => theme.spacing.s24};
  text-align: center;
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h4};
`;

export const Description = styled.p`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
