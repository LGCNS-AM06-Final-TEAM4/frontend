import styled from 'styled-components';
import { Thumb } from './cartParts.styles';

export const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Head = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  align-self: stretch;
`;

export const Toggle = styled.button`
  display: flex;
  flex: 1;
  gap: 0.75rem;
  align-items: center;
  min-width: 0;
  text-align: left;
  touch-action: manipulation;
`;

export const Thumbs = styled.span`
  display: flex;
  flex-shrink: 0;
  align-items: center;
`;

export const StackedThumb = styled(Thumb)`
  border: 0.125rem solid ${({ theme }) => theme.colors.grayScale.white};

  &:not(:last-child) {
    margin-right: -1rem;
  }
`;

export const TextGroup = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;
`;

export const Title = styled.span`
  ${({ theme }) => theme.typography.body.m600};
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const MetaLine = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  min-width: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  white-space: nowrap;
`;

export const Author = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const MetaValue = styled.span`
  flex-shrink: 0;
`;

export const Slash = styled.span`
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Chevron = styled.span<{ $expanded: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  transition: transform 0.2s ease;
  transform: rotate(${({ $expanded }) => ($expanded ? 0 : 180)}deg);

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }

  path {
    stroke-width: 2;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Items = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  align-self: stretch;
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r8};
`;

export const Item = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
`;
