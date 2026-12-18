import styled from 'styled-components';

export const Container = styled.div`
  position: relative;
  width: 100%;
  min-width: 20rem;
  min-height: 100dvh;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
    env(safe-area-inset-left);
  background-color: ${({ theme }) => theme.colors.grayScale.white};
`;
