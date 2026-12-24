import styled from 'styled-components';
import Checkbox from '@/components/Checkbox';
import { CenterSheetBase } from '@/components/CenterSheet';

export const Sheet = styled(CenterSheetBase)`
  gap: ${({ theme }) => theme.spacing.s24};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
`;

export const TextGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  text-align: center;
`;

export const Title = styled.h2`
  ${({ theme }) => theme.typography.header.h3};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const Description = styled.p`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Stepper = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Step = styled.button`
  ${({ theme }) => theme.typography.header.h2};
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.625rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
  touch-action: manipulation;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }
`;

export const Count = styled.span`
  font-size: 2.25rem;
  font-weight: 600;
  line-height: normal;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const SaveDefault = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const SaveDefaultCheckbox = styled(Checkbox)`
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 0.375rem;
`;

export const SaveDefaultLabel = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  cursor: pointer;
`;

export const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-self: stretch;

  > button {
    flex: 1 1 0;
    min-width: 0;
  }
`;
