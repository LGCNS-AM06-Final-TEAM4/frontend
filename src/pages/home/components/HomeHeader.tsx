import type { RefObject } from 'react';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import HelpCircleIcon from '@/assets/icons/help-circle.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import ViewGridIcon from '@/assets/icons/view-grid.svg?react';
import yorijoriLogo from '@/assets/images/yorijori-logo.svg';
import { TASTE_UNLOCK_COUNT, type SwipeFeed } from '@/stores/useSwipeStore';
import * as S from './HomeHeader.styles';

interface HomeHeaderProps {
  feed: SwipeFeed;
  category: string;
  wishlistCount: number;
  tasteUnlocked: boolean;
  likeCount: number;
  lockTooltipOpen: boolean;
  helpDisabled?: boolean;
  tasteTabRef: RefObject<HTMLButtonElement | null>;
  onHelpClick: () => void;
  onSearchClick: () => void;
  onWishlistClick: () => void;
  onCategoryClick: () => void;
  onFeedSelect: (nextFeed: SwipeFeed) => void;
  onViewToggleClick: () => void;
}

export default function HomeHeader({
  feed,
  category,
  wishlistCount,
  tasteUnlocked,
  likeCount,
  lockTooltipOpen,
  helpDisabled = false,
  tasteTabRef,
  onHelpClick,
  onSearchClick,
  onWishlistClick,
  onCategoryClick,
  onFeedSelect,
  onViewToggleClick,
}: HomeHeaderProps) {
  const isTaste = feed === 'taste';
  const clampedCount = Math.min(likeCount, TASTE_UNLOCK_COUNT);
  const progressPercent = (clampedCount / TASTE_UNLOCK_COUNT) * 100;

  return (
    <S.Header>
      <S.BrandRow>
        <h1>
          <S.Logo src={yorijoriLogo} alt="요리조리" width={96} height={24} />
        </h1>
        <S.TopActions>
          <S.HeaderIconButton
            type="button"
            aria-label="사용 안내 다시 보기"
            disabled={helpDisabled}
            onClick={onHelpClick}
          >
            <HelpCircleIcon />
          </S.HeaderIconButton>
          <S.HeaderIconButton type="button" aria-label="상품 검색" onClick={onSearchClick}>
            <SearchIcon />
          </S.HeaderIconButton>
          <S.HeaderIconButton
            type="button"
            aria-label={`찜한 상품 ${wishlistCount}개`}
            onClick={onWishlistClick}
          >
            <S.IconBadgeWrap>
              <HeartIcon />
              <S.WishBadge count={wishlistCount} />
            </S.IconBadgeWrap>
          </S.HeaderIconButton>
        </S.TopActions>
      </S.BrandRow>

      <S.FilterRow>
        {!isTaste ? (
          <S.CategoryButton
            type="button"
            aria-label={`카테고리 선택, 현재 ${category}`}
            onClick={onCategoryClick}
          >
            <S.CategoryLabel>{category}</S.CategoryLabel>
            <S.CategoryChevron aria-hidden>
              <ChevronRightIcon />
            </S.CategoryChevron>
          </S.CategoryButton>
        ) : (
          <span aria-hidden />
        )}

        <S.RightControls>
          <S.SortToggle role="tablist" aria-label="추천 피드 전환">
            <S.SegmentButton
              type="button"
              role="tab"
              aria-selected={!isTaste}
              $selected={!isTaste}
              onClick={() => onFeedSelect('popular')}
            >
              인기순
            </S.SegmentButton>
            <S.SegmentButton
              ref={tasteTabRef}
              type="button"
              role="tab"
              aria-selected={isTaste}
              aria-disabled={!tasteUnlocked || undefined}
              $selected={isTaste}
              $accent
              $locked={!tasteUnlocked}
              onClick={() => onFeedSelect('taste')}
            >
              내 취향
            </S.SegmentButton>
          </S.SortToggle>

          {!isTaste ? (
            <S.ViewToggleButton
              type="button"
              aria-label="리스트 보기로 전환"
              onClick={onViewToggleClick}
            >
              <ViewGridIcon />
            </S.ViewToggleButton>
          ) : (
            <S.ViewToggleSpacer aria-hidden />
          )}
        </S.RightControls>

        {lockTooltipOpen && !tasteUnlocked && (
          <S.LockTooltip role="status" aria-live="polite">
            <S.TooltipCaret aria-hidden />
            <S.TooltipMessage>이런 거 더 10개를 모으면 열 수 있어요</S.TooltipMessage>
            <S.TooltipProgressRow>
              <S.ProgressTrack>
                <S.ProgressFill $percent={progressPercent} />
              </S.ProgressTrack>
              <S.ProgressCount>
                {clampedCount}/{TASTE_UNLOCK_COUNT}
              </S.ProgressCount>
            </S.TooltipProgressRow>
          </S.LockTooltip>
        )}
      </S.FilterRow>
    </S.Header>
  );
}
