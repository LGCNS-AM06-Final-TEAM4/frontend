import styled from 'styled-components';

export const Image = styled.img<{ $width: string }>`
  width: ${({ $width }) => $width};
  height: auto;
  aspect-ratio: 1;
`;
