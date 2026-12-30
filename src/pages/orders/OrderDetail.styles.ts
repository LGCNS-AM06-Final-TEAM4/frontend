import { Link } from 'react-router';
import styled from 'styled-components';
import ComboImage from '@/components/ComboImage';

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 7.5rem;
`;

export const Inner = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: 0 ${({ theme }) => theme.spacing.s4};
`;

export const Summary = styled.header`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};

  h2 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  p {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding-top: ${({ theme }) => theme.spacing.s8};
`;

export const Label = styled.h2`
  ${({ theme }) => theme.typography.body.s500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  padding-bottom: ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  strong {
    ${({ theme }) => theme.typography.body.s600};
    color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Card = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const Items = styled(Card).attrs({ as: 'ul' })`
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.grayScale.gy100};
  }
`;

export const ItemRow = styled(Link)`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: 0.75rem 0;
`;

export const Thumbnail = styled(ComboImage)`
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  object-fit: cover;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const ItemText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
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

export const Payment = styled(Card).attrs({ as: 'dl' })`
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16};
`;

export const PaymentRow = styled.div<{ $total?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  dt {
    ${({ theme, $total }) => ($total ? theme.typography.body.l600 : theme.typography.body.m400)};
  }

  dd {
    ${({ theme, $total }) => ($total ? theme.typography.header.h3 : theme.typography.body.m500)};
  }
`;

export const Divider = styled.hr`
  width: 100%;
  height: 1px;
  margin: 0;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border: 0;
`;

export const Footer = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 5;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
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

export const Centered = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
`;
