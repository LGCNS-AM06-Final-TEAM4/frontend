import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Stepper = styled.div`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: 1.75rem;
  padding: 0 ${({ theme }) => theme.spacing.s4};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const Control = styled(IconButton)`
  svg {
    width: 0.75rem;
    height: 0.75rem;
  }

  path {
    stroke-width: 3;
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    opacity: 0.6;
  }
`;

export const Count = styled.span`
  ${({ theme }) => theme.typography.body.s600};
  width: 1.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  text-align: center;
`;
