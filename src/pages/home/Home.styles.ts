import styled from 'styled-components';

export const Page = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  padding-bottom: 7rem;
  margin-bottom: -7rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 0;
  padding: 0 ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
`;

export const EmptyCardWrap = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 22rem;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: 1.75rem;
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
`;
