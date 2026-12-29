import { Link } from 'react-router';
import styled, { css } from 'styled-components';
import IconButton from '@/components/IconButton';

const RESULT_BAR_HEIGHT = '3.875rem';

const bar = css`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24};
`;

export const EditBar = styled.form`
  ${bar};
  gap: 0.75rem;
  padding-bottom: 0.75rem;
`;

export const ResultBar = styled.div`
  ${bar};
  gap: ${({ theme }) => theme.spacing.s8};
  height: ${RESULT_BAR_HEIGHT};
`;

export const Header = styled.header<{ $hidden: boolean }>`
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  transform: ${({ $hidden }) => ($hidden ? `translateY(-${RESULT_BAR_HEIGHT})` : 'none')};
  transition: transform 0.2s ease;

  /* 키보드로 들어온 포커스가 화면 밖에 숨지 않게 함 */
  &:has(${ResultBar} :focus-visible) {
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/* 터치 영역은 44px, 자리는 아이콘 크기인 24px만 차지함 */
export const BackSlot = styled.div`
  flex-shrink: 0;
  margin: 0 -0.625rem;
`;

export const SearchBar = styled.div<{ $empty: boolean }>`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  min-width: 0;
  height: 2.875rem;
  padding: 0 ${({ theme }) => theme.spacing.s4} 0 ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border-radius: ${({ theme }) => theme.radius.r24};
  box-shadow: ${({ theme, $empty }) => ($empty ? theme.dropShadow.dsFocus : theme.dropShadow.ds200)};

  > svg {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const Input = styled.input`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  height: 100%;
  appearance: none;
  background: none;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }

  &::-webkit-search-cancel-button {
    display: none;
  }
`;

export const KeywordButton = styled.button`
  ${({ theme }) => theme.typography.body.l400};
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow: hidden;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ClearButton = styled(IconButton)`
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const CancelButton = styled.button`
  ${({ theme }) => theme.typography.body.l500};
  flex-shrink: 0;
  min-width: 2.75rem;
  min-height: 2.75rem;
  margin: 0 -0.5rem;
`;

export const Content = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s8} ${({ theme }) => theme.spacing.s24}
    max(1.5rem, env(safe-area-inset-bottom));
`;

export const SectionTitle = styled.h2`
  ${({ theme }) => theme.typography.body.xl600};
  padding-bottom: ${({ theme }) => theme.spacing.s16};
`;

export const List = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  list-style: none;
`;

export const RecentItem = styled.li`
  display: flex;
  align-items: center;
`;

const row = css`
  display: flex;
  flex: 1;
  gap: 0.75rem;
  align-items: center;
  width: 100%;
  min-width: 0;
  text-align: left;
`;

export const KeywordRow = styled.button`
  ${row};
  ${({ theme }) => theme.typography.body.l500};
  height: 3.25rem;
`;

export const PopularRow = styled.button`
  ${row};
  ${({ theme }) => theme.typography.body.l600};
  height: 3.125rem;
`;

export const ProductRow = styled(Link)`
  ${row};
  ${({ theme }) => theme.typography.body.l600};
  height: 3.75rem;
`;

export const Lead = styled.span`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const Rank = styled.span`
  flex-shrink: 0;
  min-width: 1rem;
  color: ${({ theme }) => theme.colors.primary.pp500};
  text-align: center;
`;

export const Thumb = styled.span`
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
  border-radius: ${({ theme }) => theme.radius.r12};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const RowText = styled.span`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s4};
  min-width: 0;

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    ${({ theme }) => theme.typography.body.s400};
    color: ${({ theme }) => theme.colors.grayScale.gy600};
  }
`;

export const DeleteButton = styled(IconButton)`
  margin-right: -0.8125rem;
  color: ${({ theme }) => theme.colors.grayScale.gy400};

  svg {
    width: 1.125rem;
    height: 1.125rem;
  }
`;
