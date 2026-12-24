import styled from 'styled-components';
import IconButton from '@/components/IconButton';

export const Field = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.s16};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const Stack = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: flex-start;
  min-width: 0;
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
  width: 100%;
  color: ${({ theme }) => theme.colors.grayScale.black};
  background: none;
  border: none;
  border-bottom: 0.0625rem solid ${({ theme }) => theme.colors.primary.pp500};
  outline: none;
`;

export const EditButton = styled(IconButton)`
  width: 1.35rem;
  height: 1.35rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;
