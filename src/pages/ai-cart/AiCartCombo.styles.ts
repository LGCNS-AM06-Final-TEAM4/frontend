import styled from 'styled-components';

export const Centered = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;
