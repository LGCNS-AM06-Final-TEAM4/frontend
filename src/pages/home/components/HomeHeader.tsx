import type { CSSProperties, Ref } from 'react';
import { useNavigate } from 'react-router';
import ChevronRightIcon from '@/assets/icons/chevron-right.svg?react';
import HeartIcon from '@/assets/icons/heart-outline.svg?react';
import HelpCircleIcon from '@/assets/icons/help-circle.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import ViewGridIcon from '@/assets/icons/view-grid.svg?react';
import yorijoriLogo from '@/assets/images/yorijori-logo.svg';
import { toast } from '@/components/Toast';
import { TASTE_UNLOCK_COUNT, useSwipeStore, type SwipeFeed } from '@/stores/useSwipeStore';
import { WishBadge } from '../Home.styles';

const SM = { flexShrink: 0, width: '2.25rem', height: '2.25rem' } as const;
const ICON = { className: 'icon', type: 'button' } as const;

export default function HomeHeader({
  wishlistCount: wish,
  lockTooltipOpen: tip,
  helpDisabled,
  tasteTabRef,
  onHelpClick,
  onFeedSelect,
}: {
  wishlistCount: number;
  lockTooltipOpen: boolean;
  helpDisabled?: boolean;
  tasteTabRef: Ref<HTMLButtonElement>;
  onHelpClick: () => void;
  onFeedSelect: (nextFeed: SwipeFeed) => void;
}) {
  const nav = useNavigate();
  const { feed, category: cat, tasteUnlocked: unlocked, likeCount } = useSwipeStore();
  const isTaste = feed === 'taste';
  const clamped = Math.min(likeCount, TASTE_UNLOCK_COUNT);
  const barStyle = { '--p': `${(clamped / TASTE_UNLOCK_COUNT) * 100}%` } as CSSProperties;

  return (
    <header>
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
          <button {...ICON} aria-label="상품 검색" onClick={() => nav('/search')}>
            <SearchIcon />
          </button>
          <button {...ICON} aria-label={`찜한 상품 ${wish}개`} onClick={() => nav('/my/wishlist')}>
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
            onClick={() => toast('카테고리 필터는 곧 지원돼요')}
          >
            <span>{cat}</span>
            <ChevronRightIcon width={16} height={16} aria-hidden />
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
              aria-disabled={!unlocked || undefined}
              data-on={isTaste}
              data-accent="true"
              data-locked={!unlocked}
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
              aria-label="리스트 보기로 전환"
              onClick={() => toast('리스트 보기는 곧 지원돼요')}
            >
              <ViewGridIcon width={20} height={20} />
            </button>
          )}
        </div>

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
