import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Thumb = styled.span<{ $size: string; $dimmed?: boolean }>`
  display: block;
  flex-shrink: 0;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r16};
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const RemoveButton = styled(IconButton)`
  position: relative;
  width: 1.125rem;
  height: 1.125rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  path {
    stroke-width: 2;
  }

  &::after {
    position: absolute;
    inset: -0.8125rem;
    content: '';
  }
`;
