import styled, { css } from 'styled-components';
import type { CandidateState } from './CandidateItem';

export const Item = styled.li<{ $selected: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  border: 0.0625rem solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.primary.pp500 : theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const Text = styled.div`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-width: 0;
`;

export const Name = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Price = styled.p`
  ${({ theme }) => theme.typography.body.m600};
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

const actionColors = {
  current: css`
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  `,
  selected: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  `,
  idle: css`
    color: ${({ theme }) => theme.colors.primary.pp500};
    background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  `,
};

export const Action = styled.button<{ $state: CandidateState }>`
  ${({ theme }) => theme.typography.body.m500};
  flex-shrink: 0;
  height: 2.375rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  border-radius: 0.625rem;
  ${({ $state }) => actionColors[$state]};
`;
