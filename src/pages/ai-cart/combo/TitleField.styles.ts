import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: flex-start;
  padding: ${({ theme }) => theme.spacing.s16};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 2rem;
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h4};
  max-width: 100%;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.black};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Input = styled.input`
  ${({ theme }) => theme.typography.header.h4};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.black};
  background: none;
  border: none;
  border-bottom: 0.0625rem solid ${({ theme }) => theme.colors.primary.pp500};
  outline: none;
`;

export const EditButton = styled(IconButton)`
  flex-shrink: 0;
  width: 1.35rem;
  height: 1.35rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;

export const SaveButton = styled.button`
  ${({ theme }) => theme.typography.body.m600};
  flex-shrink: 0;
  height: 2rem;
  padding: 0 0.75rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.full};

  &:disabled {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
    background-color: ${({ theme }) => theme.colors.grayScale.gy100};
    cursor: default;
  }
`;
