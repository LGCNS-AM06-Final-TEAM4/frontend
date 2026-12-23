import styled from 'styled-components';
import Card from '@/components/Card';

export const DislikeCard = styled(Card)`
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

export const CardTitle = styled.h2`
  ${({ theme }) => theme.typography.body.s600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const OptionalBadge = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const IngredientIcon = styled.img`
  width: 1rem;
  height: 1rem;
  object-fit: contain;
`;

export const HelperText = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;
