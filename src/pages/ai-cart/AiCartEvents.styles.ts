import styled, { css } from 'styled-components';
import MoleSticker from '@/components/MoleSticker';
import type { ConceptPick } from '@/services/aiEventService';

const CARD_GRADIENT = `linear-gradient(
  to bottom,
  rgb(17 17 17 / 0%),
  rgb(17 17 17 / 55%) 45%,
  rgb(17 17 17 / 85%)
)`;

export const Page = styled.main`
  display: flex;
  flex-direction: column;
  flex: 1;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24};
`;

export const BackButton = styled.button`
  display: inline-flex;
  color: ${({ theme }) => theme.colors.grayScale.gy800};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const HeaderTitle = styled.h1`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const HeaderSpacer = styled.span`
  width: 1.5rem;
`;

export const Content = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s16} 0;
`;

export const ResumeBanner = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  margin: 0 ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.r24};
`;

export const ResumeTop = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: flex-start;
`;

export const ResumeText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
`;

export const ResumeTitle = styled.h2`
  ${({ theme }) => theme.typography.body.l600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const ResumeName = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const ResumeClose = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

export const ResumeActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};

  & > * {
    flex: 1;
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0 ${({ theme }) => theme.spacing.s24};
`;

export const Said = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  display: -webkit-box;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  word-break: keep-all;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

export const Title = styled.h2`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const Conditions = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const CarouselWrapper = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Track = styled.ul`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s24};
  overflow-x: auto;
  scroll-padding: 0 ${({ theme }) => theme.spacing.s24};
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const CardItem = styled.li`
  display: flex;
  flex: 0 0 92%;
  scroll-snap-align: start;
`;

export const Card = styled.button`
  position: relative;
  display: block;
  width: 100%;
  min-height: 15rem;
  overflow: hidden;
  text-align: left;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds300};
`;

export const CardImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const CardBadgeArea = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.spacing.s16};
  left: ${({ theme }) => theme.spacing.s16};
`;

export const CardBody = styled.div`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  padding: 4rem ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24};
  background: ${CARD_GRADIENT};
`;

export const CardTitle = styled.h3`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

const badgeColors = {
  dudu: css`
    padding-left: 2.6875rem;
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.grayScale.gy800};
  `,
  season: css`
    color: ${({ theme }) => theme.colors.grayScale.black};
    background-color: ${({ theme }) => theme.colors.accent.lm};
  `,
  custom: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  `,
  classic: css`
    color: ${({ theme }) => theme.colors.grayScale.white};
    background-color: ${({ theme }) => theme.colors.primary.pp500};
  `,
};

export const Badge = styled.span<{ $pick: ConceptPick }>`
  ${({ theme }) => theme.typography.body.m600};
  position: relative;
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} 0.75rem;
  border-radius: ${({ theme }) => theme.radius.full};
  -webkit-backdrop-filter: blur(0.375rem);
  backdrop-filter: blur(0.375rem);
  ${({ $pick }) => badgeColors[$pick]};
`;

export const BadgeIcon = styled.span`
  display: inline-flex;

  svg {
    width: 1rem;
    height: 1rem;
  }
`;

export const BadgeMole = styled(MoleSticker)`
  position: absolute;
  top: 0.0625rem;
  left: 0.375rem;
`;

export const Dots = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  justify-content: center;
`;

export const Dot = styled.span<{ $active: boolean }>`
  width: ${({ $active }) => ($active ? '1.125rem' : '0.375rem')};
  height: 0.375rem;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary.pp500 : theme.colors.grayScale.gy200};
  border-radius: 0.1875rem;
  transition:
    width 0.2s ease,
    background-color 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Footer = styled.div`
  position: sticky;
  bottom: 0;
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    max(${({ theme }) => theme.spacing.s24}, env(safe-area-inset-bottom));
`;
