import styled from 'styled-components';

export const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100dvh;

  /* 숨긴 탭바가 스크롤 길이를 늘리지 않게 잘라냄, hidden으로 바꾸면 sticky 깨짐 */
  overflow: clip;
`;

export const Content = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
`;
