import styled, { css } from 'styled-components';
import IconButton from '@/components/IconButton';
import TextButton from '@/components/TextButton';

const box = css`
  height: 2.75rem;
  padding: 0 0.75rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border: 0.0625rem solid ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};
`;

export const Page = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 100dvh;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Main = styled.main<{ $center?: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  align-items: ${({ $center }) => ($center ? 'center' : 'stretch')};
  justify-content: ${({ $center }) => ($center ? 'center' : 'flex-start')};
  padding: ${({ theme }) => theme.spacing.s4} ${({ theme }) => theme.spacing.s24}
    max(3rem, env(safe-area-inset-bottom));

  h1 {
    ${({ theme }) => theme.typography.header.h2};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    word-break: keep-all;
  }
`;

export const Stack = styled.div<{ $gap?: 's4' | 's8' | 's16'; $center?: boolean; $grow?: boolean }>`
  display: flex;
  flex: ${({ $grow }) => ($grow ? 1 : '0 1 auto')};
  flex-direction: column;
  gap: ${({ theme, $gap = 's8' }) => theme.spacing[$gap]};
  align-items: ${({ $center }) => ($center ? 'center' : 'stretch')};
  min-width: 0;
  text-align: ${({ $center }) => ($center ? 'center' : 'left')};
`;

export const Row = styled.div<{ $hero?: boolean; $minH?: string }>`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-height: ${({ $minH }) => $minH ?? 'auto'};
  padding: ${({ theme, $hero }) => ($hero ? `${theme.spacing.s8} ${theme.spacing.s4} 0` : '0')};

  label {
    ${({ theme }) => theme.typography.body.m500};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
    cursor: pointer;
  }
`;

export const Sub = styled.p<{
  $tone?: 'sub' | 'muted' | 'label';
  $size?: 's' | 'm';
  $box?: boolean;
}>`
  ${({ theme, $tone, $size }) =>
    $tone === 'label'
      ? theme.typography.body.s500
      : $size === 'm'
        ? theme.typography.body.m400
        : theme.typography.body.s400};
  padding: ${({ theme, $tone, $box }) =>
    $box ? '0.625rem 0.75rem' : $tone === 'label' ? `0 ${theme.spacing.s4}` : '0'};
  color: ${({ theme, $tone = 'muted' }) =>
    $tone === 'muted' ? theme.colors.grayScale.gy400 : theme.colors.grayScale.gy600};
  background-color: ${({ theme, $box }) => ($box ? theme.colors.grayScale.gy50 : 'transparent')};
  border-radius: ${({ theme, $box }) => ($box ? theme.radius.r8 : '0')};
  word-break: keep-all;
`;

export const Card = styled.div`
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme }) => theme.dropShadow.ds200};

  & > section {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.s16};
    padding: ${({ theme }) => theme.spacing.s16} 0 ${({ theme }) => theme.spacing.s24};
  }

  & > section + section,
  & > button + button {
    border-top: 0.0625rem solid ${({ theme }) => theme.colors.grayScale.gy100};
  }

  h3 {
    ${({ theme }) => theme.typography.body.l500};
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }
`;

export const SettingRow = styled.button`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  width: 100%;
  min-height: 3.5rem;
  text-align: left;
  touch-action: manipulation;

  strong {
    ${({ theme }) => theme.typography.body.l500};
    flex: 1;
    color: ${({ theme }) => theme.colors.grayScale.gy800};
  }

  span {
    ${({ theme }) => theme.typography.body.l400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
    white-space: nowrap;
  }

  svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }

  &:focus-visible {
    outline: 0.125rem solid ${({ theme }) => theme.colors.primary.pp500};
    outline-offset: 0.125rem;
  }

  &:active {
    opacity: 0.7;
  }
`;

export const EditBtn = styled(IconButton)`
  margin: -0.625rem -0.625rem -0.625rem 0;
  color: ${({ theme }) => theme.colors.grayScale.gy600};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const Chips = styled.div<{ $wrap?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.s8};
  padding: 0.125rem 0;

  img {
    width: 1rem;
    height: 1rem;
    object-fit: contain;
  }

  ${({ $wrap }) =>
    $wrap &&
    css`
      button {
        max-width: 100%;
        height: auto;
        min-height: 2rem;
        padding-top: 0.25rem;
        padding-bottom: 0.25rem;
        text-align: left;
        overflow-wrap: anywhere;
        white-space: normal;
      }
    `}
`;

export const Pill = styled.span<{ $allergy?: boolean }>`
  ${({ theme }) => theme.typography.body.m500};
  display: inline-flex;
  gap: ${({ theme, $allergy }) => ($allergy ? theme.spacing.s8 : theme.spacing.s4)};
  align-items: center;
  max-width: 100%;
  min-height: 2.25rem;
  padding: 0.375rem ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  overflow-wrap: anywhere;
  background-color: ${({ theme, $allergy }) =>
    $allergy ? theme.colors.transparency.rd8 : theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.full};
  box-shadow: ${({ theme, $allergy }) => ($allergy ? 'none' : theme.dropShadow.ds100)};

  &::before {
    display: ${({ $allergy }) => ($allergy ? 'block' : 'none')};
    flex-shrink: 0;
    width: 0.375rem;
    height: 0.375rem;
    content: '';
    background-color: ${({ theme }) => theme.colors.status.rd};
    border-radius: ${({ theme }) => theme.radius.full};
  }

  small {
    ${({ theme }) => theme.typography.body.xs600};
    margin-left: ${({ theme }) => theme.spacing.s4};
    color: ${({ theme }) => theme.colors.primary.pp500};
  }
`;

export const Link = styled(TextButton)<{ $danger?: boolean }>`
  ${({ theme, $danger }) => ($danger ? theme.typography.body.m500 : theme.typography.body.s500)};
  align-self: ${({ $danger }) => ($danger ? 'center' : 'flex-start')};
  min-height: 2.75rem;
  color: ${({ theme, $danger }) => ($danger ? theme.colors.status.rd : theme.colors.grayScale.gy600)};
`;

export const SearchRow = styled.div`
  ${box};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;

  svg {
    flex-shrink: 0;
    width: 1rem;
    height: 1rem;
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary.pp500};
    box-shadow: 0 0 0 0.125rem ${({ theme }) => theme.colors.transparency.pp12};
  }
`;

export const Input = styled.input<{ $boxed?: boolean }>`
  ${({ theme }) => theme.typography.body.m400};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  background: transparent;
  border: none;
  ${({ $boxed }) => $boxed && box};

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &:focus {
    outline: none;
  }

  ${({ theme, $boxed }) =>
    $boxed &&
    css`
      &:focus-visible {
        border-color: ${theme.colors.primary.pp500};
        box-shadow: 0 0 0 0.125rem ${theme.colors.transparency.pp12};
      }
    `}
`;
