import styled, { css } from 'styled-components';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';

const interactiveBase = css`
  touch-action: manipulation;
  transition:
    transform 150ms cubic-bezier(0.23, 1, 0.32, 1),
    background-color 150ms ease,
    box-shadow 150ms ease;

  &:focus-visible {
    outline: 0.125rem solid ${({ theme }) => theme.colors.primary.pp500};
    outline-offset: 0.125rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active {
      transform: none;
    }
  }
`;

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Header = styled.header`
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s4};
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h2};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const ProfileSection = styled.section`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  padding: 0.75rem ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s16};
`;

export const ProfileTrigger = styled.button`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s16};
  align-items: center;
  min-width: 0;
  text-align: left;
  border-radius: ${({ theme }) => theme.radius.r12};

  &:active {
    transform: scale(0.985);
  }

  ${interactiveBase};

  &:focus-visible {
    outline-offset: 0.25rem;
  }
`;

const avatarBase = css<{ $size: 'md' | 'lg' }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ $size }) => ($size === 'lg' ? '5rem' : '4rem')};
  height: ${({ $size }) => ($size === 'lg' ? '5rem' : '4rem')};
  border-radius: ${({ theme }) => theme.radius.full};
`;

export const AvatarBox = styled.span<{ $size: 'md' | 'lg' }>`
  ${avatarBase};
`;

export const AvatarButton = styled.button<{ $size: 'md' | 'lg' }>`
  ${avatarBase};

  &:active {
    transform: scale(0.97);
  }

  ${interactiveBase};
`;

export const AvatarFrame = styled.span<{ $hasImage: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.primary.pp100};
  border-radius: ${({ theme }) => theme.radius.full};

  &::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    border-radius: inherit;
    box-shadow: inset 0 0 0 0.0625rem
      ${({ $hasImage }) => ($hasImage ? 'rgb(17 17 17 / 6%)' : 'rgb(79 70 229 / 14%)')};
  }
`;

export const AvatarImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const LogoutButton = styled.button`
  ${({ theme }) => theme.typography.body.m600};
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  height: 2.25rem;
  padding: 0 0.875rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme }) => theme.radius.r12};

  &::after {
    position: absolute;
    inset: -0.25rem 0;
    content: '';
  }

  @media (hover: hover) {
    &:hover {
      background-color: ${({ theme }) => theme.colors.grayScale.gy200};
    }
  }

  &:active {
    background-color: ${({ theme }) => theme.colors.grayScale.gy200};
    transform: scale(0.97);
  }

  ${interactiveBase};
`;

export const EditBadge = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border: 0.125rem solid ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};

  svg {
    width: 0.75rem;
    height: 0.75rem;
  }
`;

export const Nickname = styled.span`
  ${({ theme }) => theme.typography.header.h3};
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
`;

export const CardStack = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.75rem;
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24} 0.75rem;
`;

export const Chevron = styled(ChevronRightIcon)`
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  margin-left: auto;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
  transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const CardButton = styled.button`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  width: 100%;
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.s16};
  text-align: left;
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r12};
  box-shadow: ${({ theme }) => theme.dropShadow.ds100};

  @media (hover: hover) {
    &:hover {
      box-shadow: ${({ theme }) => theme.dropShadow.ds200};
    }
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    &:hover ${Chevron} {
      transform: translateX(0.125rem);
    }
  }

  &:active {
    transform: scale(0.985);
  }

  ${interactiveBase};
`;

export const CardHeader = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;
  width: 100%;
`;

export const CardTitle = styled.span`
  ${({ theme }) => theme.typography.body.xl600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const CardCount = styled.span`
  ${({ theme }) => theme.typography.body.xl600};
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.primary.pp500};
`;

export const TwoColumn = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
`;

export const ThumbGrid = styled.div<{ $compact?: boolean }>`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme, $compact }) => ($compact ? theme.spacing.s4 : theme.spacing.s8)};
  width: 100%;
  margin-top: ${({ theme }) => theme.spacing.s4};
`;

export const ComboItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;
`;

export const ThumbBox = styled.div<{ $compact?: boolean }>`
  position: relative;
  width: 100%;
  ${({ $compact }) => ($compact ? 'aspect-ratio: 1;' : 'height: 4.5rem;')}
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: ${({ theme, $compact }) => ($compact ? theme.radius.r8 : theme.radius.r12)};

  &::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    border-radius: inherit;
    box-shadow: inset 0 0 0 0.0625rem rgb(17 17 17 / 5%);
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const ComboTitle = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
`;

export const OrderSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  width: 100%;
  margin-top: auto;
`;

export const OrderDate = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const OrderAmount = styled.span`
  ${({ theme }) => theme.typography.body.l600};
  overflow: hidden;
  text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  white-space: nowrap;
`;

export const SummaryText = styled.p<{ $empty?: boolean }>`
  ${({ theme, $empty }) => ($empty ? theme.typography.body.s400 : theme.typography.body.m400)};
  overflow: hidden;
  text-overflow: ellipsis;
  color: ${({ theme, $empty }) =>
    $empty ? theme.colors.grayScale.gy400 : theme.colors.grayScale.gy600};
  word-break: keep-all;
  overflow-wrap: break-word;
  white-space: ${({ $empty }) => ($empty ? 'normal' : 'nowrap')};
`;

export const WithdrawArea = styled.div`
  display: flex;
  justify-content: center;
  padding-top: ${({ theme }) => theme.spacing.s4};

  button {
    color: ${({ theme }) => theme.colors.grayScale.gy600};

    &:focus-visible {
      outline: 0.125rem solid ${({ theme }) => theme.colors.primary.pp500};
      outline-offset: 0.125rem;
      border-radius: ${({ theme }) => theme.radius.r4};
    }
  }
`;

export const SkeletonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24};
`;

export const Row = styled.div<{ $between?: boolean; $gap?: 's8' | 's16' }>`
  display: flex;
  gap: ${({ theme, $gap = 's8' }) => theme.spacing[$gap]};
  align-items: center;
  justify-content: ${({ $between }) => ($between ? 'space-between' : 'flex-start')};
`;

export const ProfileForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s16};
  width: 100%;
`;

export const AvatarEditorRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
`;

export const HiddenFileInput = styled.input`
  display: none;
`;

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const FieldLabel = styled.label`
  ${({ theme }) => theme.typography.body.m600};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const CharCount = styled.span`
  ${({ theme }) => theme.typography.body.s400};
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const NicknameInput = styled.input<{ $hasError: boolean }>`
  ${({ theme }) => theme.typography.body.xl500};
  width: 100%;
  height: 3rem;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border: 0.0625rem solid
    ${({ theme, $hasError }) => ($hasError ? theme.colors.status.rd : theme.colors.grayScale.gy200)};
  border-radius: ${({ theme }) => theme.radius.r12};
  transition:
    border-color 150ms ease,
    box-shadow 150ms ease,
    background-color 150ms ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &:focus {
    background-color: ${({ theme }) => theme.colors.grayScale.white};
    border-color: ${({ theme, $hasError }) =>
      $hasError ? theme.colors.status.rd : theme.colors.primary.pp500};
    outline: none;
    box-shadow: 0 0 0 0.1875rem
      ${({ theme, $hasError }) =>
        $hasError ? theme.colors.transparency.rd8 : theme.colors.transparency.pp12};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const HelperText = styled.p<{ $isError: boolean }>`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme, $isError }) =>
    $isError ? theme.colors.status.rd : theme.colors.grayScale.gy600};
`;

export const WithdrawSummaryBox = styled.dl`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r8};
`;

export const WithdrawTerm = styled.dt`
  ${({ theme }) => theme.typography.body.m400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const WithdrawValue = styled.dd`
  ${({ theme }) => theme.typography.body.m600};
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
`;

export const AgreeRow = styled(Row)`
  min-height: 2.75rem;
  margin-top: ${({ theme }) => theme.spacing.s16};
`;

export const AgreeLabel = styled.label`
  ${({ theme }) => theme.typography.body.s500};
  display: flex;
  flex: 1;
  align-items: center;
  min-height: 2.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  cursor: pointer;
`;
