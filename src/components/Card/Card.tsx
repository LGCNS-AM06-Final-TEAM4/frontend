import styled from 'styled-components';

interface CardProps {
  $radius?: 20 | 24;
  $flush?: boolean;
}

const Card = styled.div<CardProps>`
  padding: ${({ theme, $flush }) => ($flush ? 0 : theme.spacing.s16)};
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme, $radius = 24 }) => ($radius === 24 ? theme.radius.r24 : '1.25rem')};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export default Card;
