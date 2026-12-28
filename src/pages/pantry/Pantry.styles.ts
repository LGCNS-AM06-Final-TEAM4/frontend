import styled from 'styled-components';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Centered = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;

export const Content = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 8rem;
`;

export const Header = styled.section`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s4} 0;
`;

export const HeaderText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  min-width: 0;

  h1 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  p {
    ${({ theme }) => theme.typography.body.m400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const Search = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

// 지우기 버튼은 label 밖에 두고, 아이콘과 입력만 label로 묶음
export const SearchField = styled.label`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  align-self: stretch;
  min-width: 0;

  > svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const SearchInput = styled.input`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background: transparent;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &::-webkit-search-cancel-button {
    display: none;
  }
`;

export const ClearButton = styled.button`
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  /* 보이는 크기는 20 그대로 두고 누르는 영역만 44로 넓힘 */
  &::before {
    position: absolute;
    inset: -0.75rem;
    content: '';
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const ResultCard = styled.ul`
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
`;

export const ResultRow = styled.button<{ $added: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s8}
    ${({ theme, $added }) => ($added ? theme.spacing.s16 : theme.spacing.s8)}
    ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  text-align: left;
`;

export const ResultText = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;

  strong {
    ${({ theme }) => theme.typography.body.m500};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  span {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }
`;

export const Match = styled.mark`
  color: ${({ theme }) => theme.colors.primary.pp500};
  background: none;
`;

export const Tag = styled.span`
  ${({ theme }) => theme.typography.body.s600};
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  height: 1.375rem;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 0.375rem;
`;

export const AddIcon = styled.span`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const ResultSkeleton = styled.span`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
`;

export const Category = styled.section`
  display: flex;
  flex-direction: column;

  & + & {
    padding-top: ${({ theme }) => theme.spacing.s24};
    border-top: 0.0625rem solid ${({ theme }) => theme.colors.grayScale.gy100};
  }
`;

export const CategoryToggle = styled.button<{ $open: boolean }>`
  ${({ theme }) => theme.typography.body.s500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  width: 100%;
  padding: 0 ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  text-align: left;

  span {
    ${({ theme }) => theme.typography.body.s600};
    color: ${({ theme }) => theme.colors.primary.pp500};
  }

  svg {
    width: 1rem;
    height: 1rem;
    margin-left: auto;
    transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});
    transition: transform 150ms ease;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
`;

export const Chips = styled.div`
  display: flex;

  &[hidden] {
    display: none;
  }

  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Footer = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  padding: 2.5rem ${({ theme }) => theme.spacing.s24} max(1.5rem, env(safe-area-inset-bottom));
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    transparent,
    ${({ theme }) => theme.colors.grayScale.gy50} 40%
  );

  > button {
    flex: 1;
    pointer-events: auto;
  }
`;
