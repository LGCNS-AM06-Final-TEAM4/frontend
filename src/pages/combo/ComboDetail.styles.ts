import { Link } from 'react-router';
import styled from 'styled-components';
import IconButton from '@/components/IconButton';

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

export const Bookmark = styled(IconButton)<{ $on: boolean }>`
  path {
    fill: ${({ $on }) => ($on ? 'currentColor' : 'none')};
  }
`;

export const Remove = styled(IconButton)`
  color: ${({ theme }) => theme.colors.status.rd};
`;

export const Content = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 7.5rem;
`;

export const Hero = styled.div`
  flex-shrink: 0;
  height: 15rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r12};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const Intro = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: 0 ${({ theme }) => theme.spacing.s4};
`;

export const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Heading = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};

  h1 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  p {
    ${({ theme }) => theme.typography.body.l400};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }
`;

export const Plain = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0 ${({ theme }) => theme.spacing.s4};

  h1 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  p {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const Author = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Avatar = styled.span`
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const AuthorText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.125rem;
  min-width: 0;

  strong {
    ${({ theme }) => theme.typography.body.m600};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  time {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }
`;

export const Like = styled.button<{ $muted: boolean }>`
  ${({ theme }) => theme.typography.body.s600};
  display: inline-flex;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} 0.75rem;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $muted }) =>
    $muted ? theme.colors.grayScale.gy400 : theme.colors.primary.pp500};
  touch-action: manipulation;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;

export const HiddenLabel = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;

export const Tags = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s4};
`;

export const Tag = styled.span`
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const Items = styled.section`
  display: flex;
  flex-direction: column;
  padding-top: ${({ theme }) => theme.spacing.s8};
  gap: ${({ theme }) => theme.spacing.s4};
`;

export const ItemsLabel = styled.h2`
  ${({ theme }) => theme.typography.body.s500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  padding: 0 ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  span {
    ${({ theme }) => theme.typography.body.s600};
    color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const ItemList = styled.ul`
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};

  li + li {
    border-top: 0.0625rem solid ${({ theme }) => theme.colors.grayScale.gy100};
  }
`;

export const Item = styled(Link)`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: 0.75rem 0;
`;

export const Thumb = styled.span<{ $dimmed: boolean }>`
  flex-shrink: 0;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};
  width: 3rem;
  height: 3rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r12};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const ItemText = styled.span<{ $dimmed: boolean }>`
  display: flex;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;

  strong {
    ${({ theme }) => theme.typography.body.l500};
    overflow: hidden;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const Quantity = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Total = styled.p`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s4} 0;

  span {
    ${({ theme }) => theme.typography.body.l500};
    flex: 1;
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }

  strong {
    ${({ theme }) => theme.typography.header.h3};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }
`;

export const SoldOutNote = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  text-align: right;
`;

export const Footer = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 2.75rem ${({ theme }) => theme.spacing.s24} max(1.75rem, env(safe-area-inset-bottom));
  pointer-events: none;
  background: linear-gradient(
    to bottom,
    transparent,
    ${({ theme }) => theme.colors.grayScale.gy50} 40%
  );

  > button {
    flex: 1 1 0;
    min-width: 0;
    pointer-events: auto;
  }
`;
