import { Link } from 'react-router';
import styled from 'styled-components';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { fadeIn } from '@/styles/overlay';

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 29;
`;

export const Popover = styled.div`
  position: absolute;
  top: calc(100% + 0.125rem);
  right: 0;
  left: 0;
  z-index: 30;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
  animation: ${fadeIn} 0.15s ease;

  > p {
    ${({ theme }) => theme.typography.body.m500};
    margin-bottom: ${({ theme }) => theme.spacing.s8};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }

  > div {
    display: flex;
    flex-wrap: wrap;
    gap: ${({ theme }) => theme.spacing.s8};
  }
`;

export const End = styled.section`
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: calc(3.5rem + env(safe-area-inset-top)) ${({ theme }) => theme.spacing.s24}
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom));
  overflow-y: auto;
  background:
    linear-gradient(
      180deg,
      ${({ theme }) => theme.colors.accent.lm}33 0%,
      ${({ theme }) => theme.colors.primary.pp100}33 55.17%,
      ${({ theme }) => theme.colors.primary.pp500}33 99.04%
    ),
    ${({ theme }) => theme.colors.grayScale.white};
`;

export const EndBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 37.4375rem;
  margin: auto 0;
  text-align: center;

  h2 {
    ${({ theme }) => theme.typography.header.h2};
    margin: ${({ theme }) => theme.spacing.s24} 0 ${({ theme }) => theme.spacing.s8};
  }

  > p {
    ${({ theme }) => theme.typography.body.l400};
    min-height: 2.75rem;
    color: ${({ theme }) => theme.colors.grayScale.gy600};
    white-space: pre-line;
  }
`;

export const Halo = styled.div`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 10rem;
  height: 10rem;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const Summary = styled(Card)`
  width: 100%;
  margin: 2rem 0;
`;

export const SummaryRow = styled.div`
  ${({ theme }) => theme.typography.body.l500};
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3.5rem;

  & + & {
    border-top: 0.0625rem solid ${({ theme }) => theme.colors.grayScale.gy100};
  }

  > span:last-child {
    display: flex;
    gap: ${({ theme }) => theme.spacing.s8};
    align-items: center;
  }
`;

export const CartCount = styled.strong<{ $filled: boolean }>`
  ${({ theme }) => theme.typography.body.l600};
  color: ${({ theme, $filled }) =>
    $filled ? theme.colors.primary.pp500 : theme.colors.grayScale.gy400};
`;

export const Thumbs = styled.span`
  display: flex;

  img {
    width: 1.75rem;
    height: 1.75rem;
    object-fit: cover;
    border: 0.125rem solid ${({ theme }) => theme.colors.grayScale.white};
    border-radius: ${({ theme }) => theme.radius.full};
  }

  img + img {
    margin-left: -0.5rem;
  }
`;

export const EndActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  max-width: 37.4375rem;
`;

export const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing.s8};
  padding-top: ${({ theme }) => theme.spacing.s4};
`;

export const Item = styled.li`
  position: relative;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 1.25rem;
`;

export const Photo = styled.div`
  ${({ theme }) => theme.typography.body.s500};
  position: relative;
  display: grid;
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
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s4} 0.75rem 0.75rem;

  > span {
    display: flex;
    gap: ${({ theme }) => theme.spacing.s4};
    align-items: center;
  }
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

export const CartButton = styled(Button)`
  z-index: 2;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  margin-top: ${({ theme }) => theme.spacing.s8};
`;

export const LoadMore = styled.div`
  min-height: 1px;
  text-align: center;
`;
