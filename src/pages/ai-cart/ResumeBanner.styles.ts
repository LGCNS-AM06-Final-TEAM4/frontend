import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Banner = styled.section`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s8}
    ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const Text = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
`;

export const Title = styled.h2`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Name = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Close = styled(IconButton)`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;
