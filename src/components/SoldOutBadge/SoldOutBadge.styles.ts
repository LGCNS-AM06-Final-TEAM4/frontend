import styled from 'styled-components';

export const Badge = styled.span`
  ${({ theme }) => theme.typography.body.s600};
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 1.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  border-radius: 0.375rem;
`;
