import styled from 'styled-components';
import Card from '@/components/Card';

export const Questions = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  width: 100%;
`;

export const QuestionCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const LabelRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const QuestionTitle = styled.h2`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const RequiredBadge = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const HelperText = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
