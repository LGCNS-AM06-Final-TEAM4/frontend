import styled from 'styled-components';

type Size = 'page' | 'inline';

export const Wrapper = styled.div<{ $size: Size }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${({ theme, $size }) => ($size === 'page' ? '2.5rem 0' : `1.75rem ${theme.spacing.s24}`)};
  text-align: center;
`;

export const Illustration = styled.div<{ $size: Size }>`
  margin-bottom: ${({ $size }) => ($size === 'page' ? '1.25rem' : '0.75rem')};
`;

export const Title = styled.p<{ $size: Size }>`
  ${({ theme, $size }) => ($size === 'page' ? theme.typography.body.xl600 : theme.typography.body.m500)};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled.p<{ $size: Size }>`
  ${({ theme, $size }) => ($size === 'page' ? theme.typography.body.m400 : theme.typography.body.s400)};
  margin-top: ${({ theme, $size }) => ($size === 'page' ? theme.spacing.s8 : theme.spacing.s4)};
  color: ${({ theme, $size }) =>
    $size === 'page' ? theme.colors.grayScale.gy600 : theme.colors.grayScale.gy400};
`;

export const ActionBox = styled.div`
  margin-top: ${({ theme }) => theme.spacing.s24};
`;
