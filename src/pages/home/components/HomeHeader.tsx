import { useRef, type CSSProperties, type Ref } from 'react';
import { useNavigate } from 'react-router';
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import HelpCircleIcon from '@/assets/icons/help-circle.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import ViewCardIcon from '@/assets/icons/view-card.svg?react';
import ViewGridIcon from '@/assets/icons/view-grid.svg?react';
import yorijoriLogo from '@/assets/images/yorijori-logo.svg';
import { ROUTES } from '@/constants/routes';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import type { HomeCategory } from '@/services/homeSwipeService';
import { TASTE_UNLOCK_COUNT, useSwipeStore, type SwipeFeed } from '@/stores/useSwipeStore';
import { WishBadge } from '../Home.styles';
import CategoryPopover from './CategoryPopover';

const SM = { flexShrink: 0, width: '2.25rem', height: '2.25rem' } as const;
const ICON = { className: 'icon', type: 'button' } as const;

export default function HomeHeader({
  wishlistCount: wish,
  lockTooltipOpen: tip,
  helpDisabled,
  tasteTabRef,
  isList,
  categories,
  categoryOpen,
  onHelpClick,
  onFeedSelect,
  onViewToggle,
  onCategoryOpenChange,
  onCategorySelect,
}: {
  wishlistCount: number;
  lockTooltipOpen: boolean;
  helpDisabled?: boolean;
  tasteTabRef: Ref<HTMLButtonElement>;
  isList: boolean;
  categories: HomeCategory[];
  categoryOpen: boolean;
  onHelpClick: () => void;
  onFeedSelect: (nextFeed: SwipeFeed) => void;
  onViewToggle: (headerBottom: number) => void;
  onCategoryOpenChange: (open: boolean) => void;
  onCategorySelect: (categoryId: string | null) => void;
}) {
  const nav = useNavigate();
  const ref = useRef<HTMLElement>(null);
  const { style } = useHideOnScroll(ref, 'top', isList, isList && !categoryOpen);
  const { feed, categoryId, tasteUnlocked: unlocked, likeCount } = useSwipeStore();
  const cat = categories.find((c) => c.categoryId === categoryId)?.name ?? '전체';
  const tasteLocked = !unlocked || categoryId !== null;
  const isTaste = feed === 'taste';
  const clamped = Math.min(likeCount, TASTE_UNLOCK_COUNT);
  const barStyle = { '--p': `${(clamped / TASTE_UNLOCK_COUNT) * 100}%` } as CSSProperties;

  return (
    <header ref={ref} style={style} data-list={isList} data-open={categoryOpen}>
      <div className="row">
        <h1>
          <img src={yorijoriLogo} alt="요리조리" width={96} height={24} />
        </h1>
        <div className="grp">
          <button
            {...ICON}
            aria-label="사용 안내 다시 보기"
            disabled={helpDisabled}
            onClick={onHelpClick}
          >
            <HelpCircleIcon />
          </button>
          <button {...ICON} aria-label="상품 검색" onClick={() => nav(ROUTES.SEARCH)}>
            <SearchIcon />
          </button>
          <button
            {...ICON}
            aria-label={`찜한 상품 ${wish}개`}
            onClick={() => nav(ROUTES.MY_WISHLIST)}
          >
            <HeartIcon />
            <WishBadge count={wish} />
          </button>
        </div>
      </div>

      <div className="row" style={{ minHeight: '2.375rem' }}>
        {isTaste ? (
          <span aria-hidden />
        ) : (
          <button
            className="cat"
            type="button"
            aria-label={`카테고리 선택, 현재 ${cat}`}
            aria-haspopup="dialog"
            aria-expanded={categoryOpen}
            onClick={() => onCategoryOpenChange(true)}
          >
            <span>{cat}</span>
            <ChevronDownIcon width={16} height={16} aria-hidden />
          </button>
        )}

        <div className="grp">
          <div className="toggle" role="tablist" aria-label="추천 피드 전환">
            <button
              type="button"
              role="tab"
              aria-selected={!isTaste}
              data-on={!isTaste}
              onClick={() => onFeedSelect('popular')}
            >
              인기순
            </button>
            <button
              ref={tasteTabRef}
              type="button"
              role="tab"
              aria-selected={isTaste}
              aria-disabled={tasteLocked || undefined}
              data-on={isTaste}
              data-accent="true"
              data-locked={tasteLocked}
              onClick={() => onFeedSelect('taste')}
            >
              내 취향
            </button>
          </div>
          {isTaste ? (
            <span style={SM} aria-hidden />
          ) : (
            <button
              {...ICON}
              style={SM}
              aria-label={isList ? '카드 보기로 전환' : '리스트 보기로 전환'}
              onClick={() => onViewToggle(ref.current?.getBoundingClientRect().bottom ?? 0)}
            >
              {isList ? (
                <ViewCardIcon width={20} height={20} />
              ) : (
                <ViewGridIcon width={20} height={20} />
              )}
            </button>
          )}
        </div>

        {categoryOpen && (
          <CategoryPopover
            categories={categories}
            selectedId={categoryId}
            onSelect={onCategorySelect}
            onClose={() => onCategoryOpenChange(false)}
          />
        )}

        {tip && !unlocked && (
          <div className="tooltip" role="status" aria-live="polite">
            <p>이런 거 더 {TASTE_UNLOCK_COUNT}개를 모으면 열 수 있어요</p>
            <div>
              <div className="bar" style={barStyle} />
              <span>
                {clamped}/{TASTE_UNLOCK_COUNT}
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
