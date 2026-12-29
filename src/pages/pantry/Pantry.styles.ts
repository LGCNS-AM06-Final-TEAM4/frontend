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
  ${({ theme }) => theme.typography.body.l400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};

  svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
  }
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
