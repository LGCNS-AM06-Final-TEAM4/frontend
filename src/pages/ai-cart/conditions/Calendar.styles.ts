import styled, { css } from 'styled-components';

export const Calendar = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Month = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding-bottom: ${({ theme }) => theme.spacing.s8};
`;

export const MonthLabel = styled.p`
  ${({ theme }) => theme.typography.body.m600};
  flex: 1;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const MonthButton = styled.button`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy200};
  }

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
`;

export const Weekday = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  padding: ${({ theme }) => theme.spacing.s8} 0;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  text-align: center;
`;

export const Cell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2.5rem;
`;

export const Day = styled.button<{ $selected: boolean; $today: boolean }>`
  ${({ theme, $selected, $today }) =>
    $selected || $today ? theme.typography.body.m500 : theme.typography.body.m400};
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  color: ${({ theme, $today }) =>
    $today ? theme.colors.primary.pp500 : theme.colors.grayScale.gy800};
  border-radius: ${({ theme }) => theme.radius.full};

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  ${({ theme, $selected }) =>
    $selected &&
    css`
      color: ${theme.colors.grayScale.white};
      background-color: ${theme.colors.primary.pp500};
    `}
`;
