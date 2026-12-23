import styled from 'styled-components';

export const Image = styled.img<{ $width: string; $aspectRatio?: string }>`
  width: ${({ $width }) => $width};
  height: auto;
  aspect-ratio: ${({ $aspectRatio = '1' }) => $aspectRatio};
  object-fit: contain;
`;
