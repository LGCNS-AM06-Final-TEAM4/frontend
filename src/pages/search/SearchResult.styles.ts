import { Link } from 'react-router';
import styled from 'styled-components';
import Button from '@/components/Button';
import Chip from '@/components/Chip';

export const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s16};
`;

export const Count = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SortChip = styled(Chip)`
  position: relative;

  /* 칩은 32px이라 누르는 영역만 위아래로 넓힘 */
  &::after {
    position: absolute;
    inset: -0.375rem 0;
    content: '';
  }

  svg {
    transition: transform 0.15s ease;
  }

  &[data-state='open'] svg {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      transition: none;
    }
  }
`;

export const Content = styled.main`
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    max(1.5rem, env(safe-area-inset-bottom));
`;

export const Centered = styled.main`
  display: grid;
  flex: 1;
  place-items: center;
  padding: 0 ${({ theme }) => theme.spacing.s24} max(1.5rem, env(safe-area-inset-bottom));
`;

export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s8};
  list-style: none;
`;

export const Item = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 1.25rem;
`;

export const Photo = styled.div`
  ${({ theme }) => theme.typography.body.s500};
  position: relative;
  display: grid;
  flex-shrink: 0;
  place-items: center;
  height: 10.625rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  &::after {
    position: absolute;
    inset: auto 0 0;
    height: 3.75rem;
    content: '';
    background: linear-gradient(transparent, ${({ theme }) => theme.colors.grayScale.gy100});
  }
`;

export const Info = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s4} 0.75rem 0.75rem;
`;

export const Name = styled(Link)`
  ${({ theme }) => theme.typography.body.l400};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  /* 카드 전체를 누르는 영역으로 넓힘, 담기 버튼은 그 위에 둠 */
  &::after {
    position: absolute;
    inset: 0;
    z-index: 1;
    content: '';
    border-radius: 1.25rem;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    box-shadow: inset 0 0 0 0.125rem ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Price = styled.p`
  ${({ theme }) => theme.typography.header.h4};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  em {
    margin-right: ${({ theme }) => theme.spacing.s4};
    font-style: normal;
    color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Rating = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

/* 가격이나 별점이 없는 카드도 버튼 줄이 맞도록 아래에 붙임 */
export const CartSlot = styled.div`
  position: relative;
  z-index: 2;
  padding-top: ${({ theme }) => theme.spacing.s8};
  margin-top: auto;
`;

export const CartButton = styled(Button)`
  padding: 0 ${({ theme }) => theme.spacing.s8};
`;

export const LoadMore = styled.div`
  min-height: 1px;
  text-align: center;
`;
