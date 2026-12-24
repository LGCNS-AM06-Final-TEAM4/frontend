import styled from 'styled-components';

export const Card = styled.article`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;
