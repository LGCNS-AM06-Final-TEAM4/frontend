import styled from 'styled-components';
import Badge from '@/components/Badge';
import Button from '@/components/Button';
import IconButton from '@/components/IconButton';

export const Page = styled.main`
  position: relative;
  flex: 1;
  padding-bottom: calc(
    5rem + max(${({ theme }) => theme.spacing.s24}, env(safe-area-inset-bottom))
  );
  background-color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const BackButton = styled(IconButton)`
  position: absolute;
  top: ${({ theme }) => theme.spacing.s8};
  left: ${({ theme }) => theme.spacing.s16};
  z-index: 1;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
`;

export const Hero = styled.div`
  position: relative;
  height: 26.25rem;
`;

export const HeroEmpty = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
`;

export const HeroTrack = styled.div<{ $dimmed: boolean }>`
  display: flex;
  height: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};

  &::-webkit-scrollbar {
    display: none;
  }

  img {
    flex: 0 0 100%;
    height: 100%;
    object-fit: cover;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }
`;

export const HeroDots = styled.div`
  position: absolute;
  right: 0;
  bottom: ${({ theme }) => theme.spacing.s16};
  left: 0;
`;

// 눌림 스케일이 transform을 쓰므로 세로 중앙은 top으로 맞춤
export const HeroNavButton = styled(IconButton)<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: calc(50% - 1.25rem);
  ${({ $side, theme }) => ({ [$side]: theme.spacing.s16 })};
  z-index: 1;
  width: 2.5rem;
  height: 2.5rem;
  background-color: ${({ theme }) => theme.colors.transparency.wt70};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);

  &::before {
    position: absolute;
    inset: -0.125rem;
    content: '';
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const Info = styled(Stack)`
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 0;

  > :first-child {
    padding-bottom: 0.75rem;
  }
`;

export const Identity = styled(Stack)<{ $dimmed: boolean }>`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
  overflow-wrap: anywhere;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.6 : 1)};

  h1 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.black};
  }
`;

export const Brand = styled.p`
  ${({ theme }) => theme.typography.body.m500};
`;

export const NoReviews = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const ReviewLink = styled.button`
  ${({ theme }) => theme.typography.body.m500};
  display: flex;
  align-self: flex-start;
  align-items: center;
  min-height: 2.75rem;
  margin: -0.75rem 0;
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  svg {
    width: 1rem;
    height: 1rem;
  }

  strong {
    display: flex;
    gap: ${({ theme }) => theme.spacing.s8};
    align-items: center;
    margin-right: ${({ theme }) => theme.spacing.s8};
    font-weight: inherit;
    color: ${({ theme }) => theme.colors.grayScale.black};
  }
`;

export const OriginalPrice = styled.del`
  ${({ theme }) => theme.typography.body.m500};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const Price = styled.strong<{ $dimmed: boolean }>`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.black};
  opacity: ${({ $dimmed }) => ($dimmed ? 0.4 : 1)};

  em {
    margin-right: ${({ theme }) => theme.spacing.s8};
    font-style: normal;
    color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const SoldOutBadge = styled(Badge)`
  ${({ theme }) => theme.typography.body.s600};
  height: 1.5rem;
  padding: 0 ${({ theme }) => theme.spacing.s8};
  border-radius: 0.375rem;
`;

export const Reason = styled.div`
  ${({ theme }) => theme.typography.body.m500};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.primary.pp700};
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.r16};

  img {
    width: 2.125rem;
    height: 1.8125rem;
    object-fit: contain;
  }
`;

export const Section = styled.section`
  ${({ theme }) => theme.typography.body.l400};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24} 0;
  overflow-wrap: anywhere;
  white-space: pre-line;

  h2 {
    ${({ theme }) => theme.typography.header.h4};
    color: ${({ theme }) => theme.colors.grayScale.black};
  }

  dt {
    ${({ theme }) => theme.typography.body.m500};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }

  > img {
    width: 100%;
    border-radius: ${({ theme }) => theme.radius.r12};
  }
`;

export const ReviewHeading = styled.div`
  ${({ theme }) => theme.typography.header.h4};
  display: flex;
  justify-content: space-between;

  strong {
    display: flex;
    gap: ${({ theme }) => theme.spacing.s8};
    align-items: center;
    color: ${({ theme }) => theme.colors.primary.pp500};
  }

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const ReviewCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.black};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r16};
`;

export const ReviewMeta = styled(Row)`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Stars = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const Star = styled.svg<{ $filled: boolean }>`
  width: 0.75rem;
  height: 0.75rem;
  color: ${({ theme, $filled }) => ($filled ? theme.colors.grayScale.gy600 : theme.colors.grayScale.gy200)};
`;

export const Footer = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9;
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    max(${({ theme }) => theme.spacing.s24}, env(safe-area-inset-bottom));
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};
`;

export const WishButton = styled(IconButton)`
  width: 3.5rem;
  height: 3.5rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 0.875rem;

  &[aria-pressed='true'] {
    color: ${({ theme }) => theme.colors.status.rd};
  }
`;

export const CartButton = styled(Button)`
  ${({ theme }) => theme.typography.body.xl500};
  flex: 1;
  box-shadow: none;

  svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  &:disabled:not([aria-busy='true']) {
    color: ${({ theme }) => theme.colors.grayScale.gy600};
    background-color: ${({ theme }) => theme.colors.grayScale.gy200};
    opacity: 1;
  }
`;
