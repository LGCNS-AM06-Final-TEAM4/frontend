import styled from 'styled-components';
import Card from '@/components/Card';

export const Page = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow-x: clip;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Header = styled.header`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3.25rem;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24};
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-left: -0.125rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  border-radius: ${({ theme }) => theme.radius.full};
  transition:
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 120ms cubic-bezier(0.23, 1, 0.32, 1);

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:active:not(:disabled) {
    opacity: 0.65;
    transform: scale(0.94);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Content = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24} 6.875rem;
`;

export const Hero = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  padding-bottom: ${({ theme }) => theme.spacing.s24};
`;

export const Halo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 11.25rem;
  height: 11.25rem;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  text-align: center;
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Subtitle = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Summary = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const Section = styled.section`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const SectionLabel = styled.h2`
  ${({ theme }) => theme.typography.body.s500};
  padding: 0 ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s8};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const SummaryCard = styled(Card)`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const SummaryRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16} 0;
`;

export const RowLabel = styled.span`
  ${({ theme }) => theme.typography.body.l500};
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const RowValue = styled.span`
  ${({ theme }) => theme.typography.body.m400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  text-align: right;
  word-break: keep-all;
`;

export const SummaryBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  padding: ${({ theme }) => theme.spacing.s16} 0;
`;

export const BlockHeader = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

export const LikesCard = styled(Card)`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
`;

export const LikesText = styled.p`
  ${({ theme }) => theme.typography.body.l500};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  word-break: keep-all;
`;

export const Divider = styled.hr`
  width: 100%;
  height: 1px;
  border: 0;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
`;

export const EditButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: -0.625rem;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  border-radius: ${({ theme }) => theme.radius.full};
  transition:
    transform 120ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 120ms cubic-bezier(0.23, 1, 0.32, 1);

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:active:not(:disabled) {
    opacity: 0.65;
    transform: scale(0.92);
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.colors.grayScale.gy800};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
`;

export const AllergyTag = styled.span`
  ${({ theme }) => theme.typography.body.s500};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 2rem;
  padding: 0 0.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
  background-color: ${({ theme }) => theme.colors.transparency.rd8};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const DangerDot = styled.span`
  width: 0.375rem;
  height: 0.375rem;
  background-color: ${({ theme }) => theme.colors.status.rd};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const DislikeTag = styled.span`
  ${({ theme }) => theme.typography.body.m500};
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  height: 2.25rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
`;

export const IngredientIcon = styled.img`
  width: 1rem;
  height: 1rem;
  object-fit: contain;
`;

export const EmptyValue = styled.p`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Note = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  padding-top: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  text-align: center;
  white-space: pre-line;
`;

export const Footer = styled.footer`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  padding: ${({ theme }) => theme.spacing.s24}
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-right))
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-bottom))
    calc(${({ theme }) => theme.spacing.s24} + env(safe-area-inset-left));
  background: linear-gradient(
    to bottom,
    rgb(245 245 247 / 0%) 0%,
    ${({ theme }) => theme.colors.grayScale.gy50} 40%,
    ${({ theme }) => theme.colors.grayScale.gy50} 100%
  );
`;
