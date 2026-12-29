import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import TopBar from '@/components/TopBar';
import { ROUTES } from '@/constants/routes';
import {
  WISHLIST_COPY,
  WISHLIST_EMPTY_COPY,
  WISHLIST_ERROR_CODE,
  WISHLIST_ERROR_COPY,
  WISHLIST_STALE_CODES,
  WISHLIST_TOAST_COPY,
} from '@/constants/wishlist';
import { useToastAbove } from '@/hooks/useToastAbove';
import { ApiError, queryKeys, toApiError } from '@/lib';
import { homeSwipeQueries, type HomeCategory } from '@/services/homeSwipeService';
import { BatchDeletePartialError, wishListQuery } from '@/services/wishService';
import { toast } from '@/stores/useToastStore';
import { hasPreviousHistory } from '@/utils/history';
import { WishlistCard, WishlistSkeletonCards } from './components/WishlistCard';
import { WISHLIST_BATCH_DELETE_KEY, useWishlistBatchDelete } from './useWishlistBatchDelete';
import * as S from './Wishlist.styles';

const ALL_CATEGORY: HomeCategory[] = [
  { categoryId: null, name: WISHLIST_COPY.allCategory, order: 0 },
];
const SKELETON_COUNT = 6;
const NEXT_PAGE_SKELETON_COUNT = 2;

const isCursorInvalid = (error: unknown) =>
  error instanceof ApiError && error.code === WISHLIST_ERROR_CODE.CURSOR_INVALID;

export default function Wishlist() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const mockScenario =
    import.meta.env.DEV && searchParams.has('mock') ? searchParams.get('mock') || 'default' : null;
  const selectedCategoryId = searchParams.get('category') || null;

  const categoriesQuery = useQuery(homeSwipeQueries.categories(mockScenario !== null || undefined));
  const categories = categoriesQuery.data?.length ? categoriesQuery.data : ALL_CATEGORY;
  const listQueryOptions = wishListQuery(selectedCategoryId, mockScenario);
  const listQuery = useInfiniteQuery(listQueryOptions);
  const { fetchNextPage } = listQuery;

  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const currentCategoryRef = useRef(selectedCategoryId);

  useEffect(() => {
    currentCategoryRef.current = selectedCategoryId;
  }, [selectedCategoryId]);

  const items = [
    ...new Map(
      (listQuery.data?.pages ?? [])
        .flatMap((page) => page.items)
        .map((item) => [item.productId, item]),
    ).values(),
  ];
  const itemIds = new Set(items.map((item) => item.productId));
  const selectedIds = selected.filter((id) => itemIds.has(id));
  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const isEditing = editing && items.length > 0;
  const totalCount = listQuery.data?.pages[0]?.totalCount ?? 0;
  const latestEpoch = listQuery.data?.pages.at(-1)?.epoch ?? listQuery.data?.pages[0]?.epoch ?? '';

  const footerRef = useRef<HTMLDivElement>(null);
  const removeButtonRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const doneButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterChangeRef = useRef<'edit' | 'done' | 'tab' | null>(null);

  useToastAbove(footerRef, removeButtonRef, isEditing);

  const activeCategoryIndex = Math.max(
    0,
    categories.findIndex((category) => category.categoryId === selectedCategoryId),
  );

  useEffect(() => {
    const target = focusAfterChangeRef.current;
    if (!target) return;
    focusAfterChangeRef.current = null;
    if (target === 'done') doneButtonRef.current?.focus();
    else if (target === 'edit')
      (editButtonRef.current ?? tabRefs.current[activeCategoryIndex])?.focus();
    else if (target === 'tab') tabRefs.current[activeCategoryIndex]?.focus();
  }, [isEditing, items.length, activeCategoryIndex]);

  useEffect(() => {
    if (!editing || listQuery.isPending || listQuery.isFetching || items.length > 0) return;
    setEditing(false);
    setSelected([]);
    tabRefs.current[activeCategoryIndex]?.focus();
  }, [editing, listQuery.isPending, listQuery.isFetching, items.length, activeCategoryIndex]);

  const canLoadMore =
    listQuery.hasNextPage && !listQuery.isFetching && !listQuery.isFetchNextPageError;

  useEffect(() => {
    const end = endRef.current;
    if (!canLoadMore || !end) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '160px 0px' },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [canLoadMore, fetchNextPage]);

  const removeWishes = useWishlistBatchDelete();

  const exitEditing = () => {
    setEditing(false);
    setSelected([]);
  };

  const startEditing = () => {
    focusAfterChangeRef.current = 'done';
    setEditing(true);
  };

  const finishEditing = () => {
    focusAfterChangeRef.current = 'edit';
    exitEditing();
  };

  const handleBack = () => {
    if (isEditing) {
      finishEditing();
      return;
    }
    if (hasPreviousHistory()) navigate(-1);
    else navigate(ROUTES.MYPAGE, { replace: true });
  };

  const selectCategory = (categoryId: string | null) => {
    if (categoryId === selectedCategoryId) return;
    currentCategoryRef.current = categoryId;
    exitEditing();
    window.scrollTo(0, 0);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (categoryId) next.set('category', categoryId);
        else next.delete('category');
        return next;
      },
      { replace: true },
    );
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = categories.length - 1;
    const nextIndex = {
      ArrowLeft: activeCategoryIndex === 0 ? last : activeCategoryIndex - 1,
      ArrowRight: activeCategoryIndex === last ? 0 : activeCategoryIndex + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectCategory(categories[nextIndex].categoryId);
    const nextTab = tabRefs.current[nextIndex];
    nextTab?.focus();
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nextTab?.scrollIntoView({
      behavior: isReduced ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  };

  const toggleItem = (productId: string) => {
    if (removeWishes.isPending) return;
    setSelected((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  };

  const toggleAll = () => {
    if (removeWishes.isPending) return;
    setSelected(allSelected ? [] : items.map((item) => item.productId));
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0 || qc.isMutating({ mutationKey: WISHLIST_BATCH_DELETE_KEY }) > 0) {
      return;
    }
    const requestedCategory = selectedCategoryId;
    const selectedSet = new Set(selectedIds);
    const targets = items
      .filter((item) => selectedSet.has(item.productId))
      .map(({ productId, activeAddEventId, wishlistRevision }) => ({
        productId,
        activeAddEventId,
        wishlistRevision,
      }));
    const willEmpty = targets.length >= items.length && !listQuery.hasNextPage;

    removeWishes.mutate(
      { epoch: latestEpoch, targets, listQueryKey: listQueryOptions.queryKey },
      {
        onSuccess: (response) => {
          setSelected((current) => current.filter((id) => !selectedSet.has(id)));
          if (
            requestedCategory === currentCategoryRef.current &&
            (willEmpty || response.wishCount === 0)
          ) {
            focusAfterChangeRef.current = 'tab';
            setEditing(false);
          }
          toast(WISHLIST_TOAST_COPY.removed, { type: 'deleted' });
        },
        onError: (error) => {
          if (error instanceof BatchDeletePartialError && error.removedBeforeFailure > 0) {
            toast(WISHLIST_TOAST_COPY.partialRemoveFailed, { type: 'danger' });
            return;
          }
          const { code } = toApiError(error);
          toast(
            WISHLIST_STALE_CODES.has(code)
              ? WISHLIST_TOAST_COPY.stale
              : WISHLIST_TOAST_COPY.removeFailed,
            { type: 'danger' },
          );
        },
      },
    );
  };

  const handleLoadMoreRetry = () => {
    if (isCursorInvalid(listQuery.error)) {
      window.scrollTo(0, 0);
      void qc.resetQueries({ queryKey: queryKeys.wishes.list(selectedCategoryId) });
      return;
    }
    void fetchNextPage();
  };

  const panelId = `wishlist-panel-${selectedCategoryId ?? 'all'}`;
  const activeTabId = `wishlist-tab-${categories[activeCategoryIndex]?.categoryId ?? 'all'}`;

  const renderBody = () => {
    if (listQuery.isPending || (items.length === 0 && listQuery.isFetching)) {
      return (
        <>
          <S.Toolbar aria-hidden>
            <Skeleton width="76%" height="0.75rem" />
            <Skeleton width="2.25rem" height="0.75rem" />
          </S.Toolbar>
          <S.Grid aria-busy aria-label={WISHLIST_COPY.loading}>
            <WishlistSkeletonCards count={SKELETON_COUNT} />
          </S.Grid>
        </>
      );
    }

    if ((!listQuery.data || items.length === 0) && listQuery.isError) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={WISHLIST_ERROR_COPY.title}
            description={WISHLIST_ERROR_COPY.description}
            action={{
              label: WISHLIST_ERROR_COPY.action,
              onClick: () => {
                if (categoriesQuery.isError) void categoriesQuery.refetch();
                void listQuery.refetch();
              },
            }}
          />
        </S.Centered>
      );
    }

    if (items.length === 0) {
      const emptyCopy = selectedCategoryId ? WISHLIST_EMPTY_COPY.category : WISHLIST_EMPTY_COPY.all;
      return (
        <S.Centered>
          <EmptyState
            pose="love"
            title={emptyCopy.title}
            description={emptyCopy.description}
            action={{
              label: emptyCopy.action,
              onClick: () => {
                if (selectedCategoryId) selectCategory(null);
                else navigate(ROUTES.HOME);
              },
            }}
          />
        </S.Centered>
      );
    }

    const cursorExpired = isCursorInvalid(listQuery.error);

    return (
      <>
        <S.Toolbar>
          {isEditing ? (
            <>
              <S.SelectAll
                type="button"
                role="checkbox"
                aria-checked={allSelected ? true : selectedIds.length > 0 ? 'mixed' : false}
                aria-label={WISHLIST_COPY.selectAll}
                aria-describedby="wishlist-selected-count"
                disabled={removeWishes.isPending}
                onClick={toggleAll}
              >
                <S.SelectAllCheck $checked={allSelected} aria-hidden>
                  {allSelected && <CheckIcon />}
                </S.SelectAllCheck>
                {WISHLIST_COPY.selectAll}
                <span id="wishlist-selected-count">
                  {WISHLIST_COPY.selectedCount(selectedIds.length, items.length)}
                </span>
              </S.SelectAll>
              <S.DoneButton ref={doneButtonRef} type="button" onClick={finishEditing}>
                {WISHLIST_COPY.done}
              </S.DoneButton>
            </>
          ) : (
            <>
              <S.Count role="status">{WISHLIST_COPY.count(totalCount)}</S.Count>
              <S.EditButton ref={editButtonRef} type="button" onClick={startEditing}>
                {WISHLIST_COPY.edit}
              </S.EditButton>
            </>
          )}
        </S.Toolbar>

        <S.Grid>
          {items.map((item) => (
            <WishlistCard
              key={item.productId}
              item={item}
              editing={isEditing}
              checked={selectedIds.includes(item.productId)}
              selectionDisabled={removeWishes.isPending}
              onToggle={toggleItem}
            />
          ))}
          {listQuery.isFetchingNextPage && (
            <WishlistSkeletonCards count={NEXT_PAGE_SKELETON_COUNT} />
          )}
        </S.Grid>

        <S.LoadMore ref={endRef}>
          {listQuery.isFetchNextPageError && !listQuery.isFetchingNextPage && (
            <TextButton onClick={handleLoadMoreRetry}>
              {cursorExpired ? WISHLIST_COPY.cursorExpired : WISHLIST_COPY.loadMoreError}
            </TextButton>
          )}
        </S.LoadMore>
      </>
    );
  };

  return (
    <S.Page>
      <TopBar
        title={WISHLIST_COPY.title}
        background="gray"
        hideOnScroll={!isEditing}
        onBack={handleBack}
      />

      <S.TabBar
        role="tablist"
        aria-label={WISHLIST_COPY.categoriesLabel}
        onKeyDown={handleTabKeyDown}
      >
        {categories.map((category, index) => {
          const isActive = category.categoryId === selectedCategoryId;
          const tabId = `wishlist-tab-${category.categoryId ?? 'all'}`;
          return (
            <S.CategoryTab
              key={category.categoryId ?? 'all'}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={tabId}
              tabIndex={index === activeCategoryIndex ? 0 : -1}
              aria-selected={isActive}
              aria-controls={isActive ? panelId : undefined}
              $active={isActive}
              onClick={() => selectCategory(category.categoryId)}
            >
              {category.name}
            </S.CategoryTab>
          );
        })}
      </S.TabBar>

      <S.Content $editing={isEditing} role="tabpanel" id={panelId} aria-labelledby={activeTabId}>
        {renderBody()}
      </S.Content>

      {isEditing && (
        <S.Footer ref={footerRef}>
          <Button
            ref={removeButtonRef}
            variant="primary"
            size="L"
            fullWidth
            disabled={selectedIds.length === 0 || removeWishes.isPending}
            aria-busy={removeWishes.isPending}
            onClick={handleBatchDelete}
          >
            {WISHLIST_COPY.remove}
          </Button>
        </S.Footer>
      )}
    </S.Page>
  );
}
