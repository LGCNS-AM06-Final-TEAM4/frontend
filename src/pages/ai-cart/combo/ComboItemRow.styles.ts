import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Row = styled.li<{ $warning: boolean }>`
  position: relative;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme, $warning }) =>
    $warning ? theme.colors.transparency.rd6 : theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r16};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Thumb = styled.span<{ $warning: boolean }>`
  position: relative;
  display: block;
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme, $warning }) => ($warning ? theme.radius.r4 : theme.radius.r8)};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: inherit;
  }
`;

export const AllergyBadge = styled.span`
  ${({ theme }) => theme.typography.body.xs600};
  position: absolute;
  bottom: -0.375rem;
  left: 50%;
  display: inline-flex;
  align-items: center;
  height: 1.125rem;
  padding: 0 0.375rem;
  white-space: nowrap;
  transform: translateX(-50%);
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.status.rd};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const Text = styled.div<{ $warning: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme, $warning }) => ($warning ? theme.spacing.s8 : theme.spacing.s4)};
  min-width: 0;
`;

export const Name = styled.p<{ $warning: boolean; $removed: boolean }>`
  ${({ theme }) => theme.typography.body.l400};
  overflow: hidden;
  color: ${({ theme, $warning, $removed }) =>
    $removed
      ? theme.colors.grayScale.gy400
      : $warning
        ? theme.colors.grayScale.black
        : theme.colors.grayScale.gy800};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Meta = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Slash = styled.span`
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Controls = styled.div`
  display: flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Control = styled(IconButton)`
  width: 2rem;
  height: 2rem;
  color: ${({ theme }) => theme.colors.grayScale.black};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r16};

  svg {
    width: 1rem;
    height: 1rem;
  }

  path {
    stroke-width: 2;
  }
`;

export const Restore = styled(IconButton)`
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  color: ${({ theme }) => theme.colors.grayScale.black};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 1.125rem;

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
`;
