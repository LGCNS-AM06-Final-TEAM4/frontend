import styled from 'styled-components';

export const Container = styled.div`
  position: relative;
  width: 100%;
  min-width: 20rem;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left);
`;
