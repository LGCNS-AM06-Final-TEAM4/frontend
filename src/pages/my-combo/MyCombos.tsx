import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import Skeleton from '@/components/Skeleton';
import TopBar from '@/components/TopBar';
import { COMBO_DELETE_COPY, COMBO_DETAIL_TOAST_COPY } from '@/constants/comboDetail';
import { FROM_MY_COMBOS_STATE, MY_COMBO_COPY, MY_COMBO_DRAFT_POLICY } from '@/constants/myCombo';
import { ROUTES } from '@/constants/routes';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys } from '@/lib';
import { deleteMyCombos, getMyCombos, type MyCombo } from '@/services/comboDetailService';
import { toast } from '@/stores/useToastStore';
import { getDraftCombos } from '@/services/comboService';
import { formatPrice } from '../ai-cart/combo/formatPrice';
import { formatEditedAgo, getDaysLeft } from './draftTime';
import * as S from './MyCombos.styles';

const TABS = [
  { id: 'saved', label: MY_COMBO_COPY.savedTab },
  { id: 'draft', label: MY_COMBO_COPY.draftTab },
] as const;

const SKELETON_COUNT = 6;
const DRAFT_CLOCK_MS = 60 * 1000;
const DELETE_KEY = [...queryKeys.myCombos.all, 'delete'];

export default function MyCombos() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const mock = import.meta.env.DEV ? searchParams.get('mock') : null;
  const tab = searchParams.get('tab') === 'draft' ? 'draft' : 'saved';

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [...queryKeys.myCombos.saved(), mock],
    queryFn: () =>
      getMyCombos({
        empty: mock === 'empty',
        fail: mock === 'error',
        imageFallback: mock === 'image-fallback',
      }),
    enabled: tab === 'saved',
  });

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (tab !== 'draft') return;
    const tick = () => setNow(new Date());
    const onVisible = () => document.visibilityState === 'visible' && tick();
    tick();
    const timer = window.setInterval(tick, DRAFT_CLOCK_MS);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [tab]);

  const drafts = useQuery({
    queryKey: [...queryKeys.myCombos.drafts(), mock],
    queryFn: () =>
      getDraftCombos({
        empty: mock === 'empty',
        fail: mock === 'error',
        imageFallback: mock === 'image-fallback',
      }),
    enabled: tab === 'draft',
  });

  const visibleDrafts = drafts.data?.filter(({ expiresAt }) => getDaysLeft(expiresAt, now) !== 0);

  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const combos = data ?? [];
  const selectedIds = selected.filter((id) => combos.some((combo) => combo.id === id));
  const selectedCombos = combos.filter(({ id }) => selectedIds.includes(id));
  const allSelected = combos.length > 0 && selectedIds.length === combos.length;
  const isEditing = editing && tab === 'saved' && combos.length > 0;

  const footerRef = useRef<HTMLDivElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  useToastAbove(footerRef, deleteButtonRef, isEditing);

  const remove = useMutation({
    mutationKey: DELETE_KEY,
    mutationFn: (ids: string[]) => deleteMyCombos(ids, { fail: mock === 'delete-error' }),
    onSuccess: (_result, ids) => {
      qc.setQueriesData<MyCombo[]>({ queryKey: queryKeys.myCombos.saved() }, (cached) =>
        cached?.filter(({ id }) => !ids.includes(id)),
      );
      ids.forEach((id) => {
        qc.removeQueries({ queryKey: queryKeys.comboDetail.detail(id) });
        void qc.invalidateQueries({ queryKey: queryKeys.combos.detail(id) });
      });
      void qc.invalidateQueries({ queryKey: queryKeys.myCombos.all });
    },
  });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const doneButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterToggle = useRef<'edit' | 'done' | null>(null);
  const deletedRef = useRef(false);

  useEffect(() => {
    const target = focusAfterToggle.current;
    focusAfterToggle.current = null;
    if (target === 'edit') editButtonRef.current?.focus();
    if (target === 'done') doneButtonRef.current?.focus();
  }, [isEditing]);

  const exitEditing = () => {
    setEditing(false);
    setSelected([]);
  };

  const startEditing = () => {
    focusAfterToggle.current = 'done';
    setEditing(true);
  };

  const finishEditing = () => {
    focusAfterToggle.current = 'edit';
    exitEditing();
  };

  const focusAfterDelete = () => {
    if (!deletedRef.current) return;
    deletedRef.current = false;
    (editButtonRef.current ?? tabRefs.current[0])?.focus();
  };

  const selectTab = (id: (typeof TABS)[number]['id']) => {
    exitEditing();
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id === 'saved') next.delete('tab');
        else next.set('tab', id);
        return next;
      },
      { replace: true },
    );
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = TABS.findIndex(({ id }) => id === tab);
    const last = TABS.length - 1;
    const target = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectTab(TABS[target].id);
    tabRefs.current[target]?.focus();
  };

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );

  const toggleAll = () => setSelected(allSelected ? [] : combos.map(({ id }) => id));

  const confirmDelete = () => {
    if (selectedIds.length === 0 || qc.isMutating({ mutationKey: DELETE_KEY }) > 0) return;
    remove.mutate(selectedIds, {
      onSuccess: () => {
        deletedRef.current = true;
        setDeleteOpen(false);
        exitEditing();
        toast(COMBO_DETAIL_TOAST_COPY.deleted, { type: 'deleted' });
      },
      onError: () => {
        setDeleteOpen(false);
        toast(COMBO_DETAIL_TOAST_COPY.deleteFailed, { type: 'danger' });
      },
    });
  };

  const renderToolbar = () => {
    if (tab === 'draft') {
      if (drafts.isError || visibleDrafts?.length === 0) return null;
      return (
        <S.Toolbar $editing={false}>
          {visibleDrafts ? (
            <S.DraftNotice>
              {MY_COMBO_COPY.draftNotice(MY_COMBO_DRAFT_POLICY.keepDays)}
            </S.DraftNotice>
          ) : (
            <S.DraftNotice as="span">
              <Skeleton width="12rem" />
            </S.DraftNotice>
          )}
        </S.Toolbar>
      );
    }
    if (isError || (!isPending && combos.length === 0)) return null;
    if (!isEditing) {
      return (
        <S.Toolbar $editing={false}>
          <S.EditButton
            ref={editButtonRef}
            type="button"
            disabled={isPending}
            onClick={startEditing}
          >
            {MY_COMBO_COPY.edit}
          </S.EditButton>
        </S.Toolbar>
      );
    }
    return (
      <S.Toolbar $editing>
        <S.SelectAll
          type="button"
          role="checkbox"
          aria-checked={allSelected ? true : selectedIds.length > 0 ? 'mixed' : false}
          aria-label={MY_COMBO_COPY.selectAll}
          aria-describedby="my-combo-selected-count"
          onClick={toggleAll}
        >
          <S.SelectAllCheck $checked={allSelected} aria-hidden>
            {allSelected && <CheckIcon />}
          </S.SelectAllCheck>
          {MY_COMBO_COPY.selectAll}
          <span id="my-combo-selected-count">
            {MY_COMBO_COPY.selectedCount(selectedIds.length, combos.length)}
          </span>
        </S.SelectAll>
        <S.DoneButton ref={doneButtonRef} type="button" onClick={finishEditing}>
          {MY_COMBO_COPY.done}
        </S.DoneButton>
      </S.Toolbar>
    );
  };

  const renderSkeleton = () => (
    <S.Grid aria-busy>
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <S.SkeletonCard key={index}>
          <S.SkeletonThumbnail>
            <S.ThumbnailSkeleton shape="box" width="100%" height="100%" />
          </S.SkeletonThumbnail>
          <S.SkeletonInfo>
            <Skeleton width="100%" />
            <Skeleton width="4.75rem" height="0.625rem" />
            <Skeleton width="3.3125rem" height="0.625rem" />
          </S.SkeletonInfo>
        </S.SkeletonCard>
      ))}
    </S.Grid>
  );

  const renderDraft = () => {
    if (drafts.isPending) return renderSkeleton();

    if (drafts.isError) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={MY_COMBO_COPY.draftLoadError}
            action={{ label: MY_COMBO_COPY.retry, onClick: () => void drafts.refetch() }}
          />
        </S.Centered>
      );
    }

    if (!visibleDrafts?.length) {
      return (
        <S.Centered>
          <EmptyState
            pose="basket"
            title={MY_COMBO_COPY.draftEmptyTitle}
            description={MY_COMBO_COPY.draftEmptyDescription}
            action={{ label: MY_COMBO_COPY.startAiCart, onClick: () => navigate(ROUTES.AI_CART) }}
          />
        </S.Centered>
      );
    }

    return (
      <S.Grid>
        {visibleDrafts.map(
          ({ id, title, image, fallbackImageUrl, itemCount, totalPrice, updatedAt, expiresAt }) => {
            const daysLeft = getDaysLeft(expiresAt, now);
            const edited = formatEditedAgo(updatedAt, now);
            return (
              <li key={id}>
                <S.Card to={generatePath(ROUTES.AI_CART_COMBO, { comboId: id })}>
                  <S.ThumbnailFrame $selected={false}>
                    <S.Thumbnail src={image} fallbackSrc={fallbackImageUrl} />
                    {daysLeft !== null && daysLeft > 0 && (
                      <S.ExpiryChip $lastDay={daysLeft === 1}>
                        {daysLeft === 1 ? MY_COMBO_COPY.lastDay : MY_COMBO_COPY.expiresIn(daysLeft)}
                      </S.ExpiryChip>
                    )}
                  </S.ThumbnailFrame>
                  <S.Info>
                    <strong>{title}</strong>
                    <span>{MY_COMBO_COPY.summary(itemCount, formatPrice(totalPrice))}</span>
                    {edited && <small>{edited}</small>}
                  </S.Info>
                </S.Card>
              </li>
            );
          },
        )}
      </S.Grid>
    );
  };

  const renderSaved = () => {
    if (isPending) return renderSkeleton();

    if (isError) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={MY_COMBO_COPY.loadError}
            action={{ label: MY_COMBO_COPY.retry, onClick: () => void refetch() }}
          />
        </S.Centered>
      );
    }

    if (combos.length === 0) {
      return (
        <S.Centered>
          <EmptyState
            pose="basket"
            title={MY_COMBO_COPY.emptyTitle}
            description={MY_COMBO_COPY.emptyDescription}
            action={{ label: MY_COMBO_COPY.goAiCart, onClick: () => navigate(ROUTES.AI_CART) }}
          />
        </S.Centered>
      );
    }

    return (
      <S.Grid>
        {combos.map(({ id, title, image, fallbackImageUrl, itemCount, totalPrice }) => {
          const checked = selectedIds.includes(id);
          const content = (
            <>
              <S.ThumbnailFrame $selected={isEditing && checked}>
                <S.Thumbnail src={image} fallbackSrc={fallbackImageUrl} />
                {isEditing && (
                  <S.CardCheck $checked={checked} aria-hidden>
                    <CheckIcon />
                  </S.CardCheck>
                )}
              </S.ThumbnailFrame>
              <S.Info>
                <strong>{title}</strong>
                <span>{MY_COMBO_COPY.summary(itemCount, formatPrice(totalPrice))}</span>
              </S.Info>
            </>
          );
          return (
            <li key={id}>
              {isEditing ? (
                <S.SelectCard
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  aria-label={MY_COMBO_COPY.select(title)}
                  onClick={() => toggle(id)}
                >
                  {content}
                </S.SelectCard>
              ) : (
                <S.Card
                  to={`${generatePath(ROUTES.COMBO_DETAIL, { comboId: id })}?type=SAVED`}
                  state={FROM_MY_COMBOS_STATE}
                >
                  {content}
                </S.Card>
              )}
            </li>
          );
        })}
      </S.Grid>
    );
  };

  const shared = selectedCombos.some((combo) => combo.shared);
  const paid = selectedCombos.some((combo) => combo.paid);

  return (
    <S.Page>
      <TopBar
        title={MY_COMBO_COPY.title}
        background="gray"
        onBack={isEditing ? finishEditing : undefined}
      />
      <S.Content $editing={isEditing}>
        <S.TabList role="tablist" aria-label={MY_COMBO_COPY.tabsLabel} onKeyDown={onTabKeyDown}>
          {TABS.map(({ id, label }, index) => (
            <S.Tab
              key={id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`my-combo-tab-${id}`}
              tabIndex={tab === id ? 0 : -1}
              aria-selected={tab === id}
              aria-controls={tab === id ? `my-combo-panel-${id}` : undefined}
              $active={tab === id}
              onClick={() => selectTab(id)}
            >
              {label}
            </S.Tab>
          ))}
        </S.TabList>

        <S.Panel
          role="tabpanel"
          id={`my-combo-panel-${tab}`}
          aria-labelledby={`my-combo-tab-${tab}`}
        >
          {renderToolbar()}
          {tab === 'saved' ? renderSaved() : renderDraft()}
        </S.Panel>
      </S.Content>

      {isEditing && (
        <S.Footer ref={footerRef}>
          <Button
            ref={deleteButtonRef}
            variant="dark"
            disabled={selectedIds.length === 0}
            onClick={() => setDeleteOpen(true)}
          >
            {MY_COMBO_COPY.delete}
          </Button>
        </S.Footer>
      )}

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={MY_COMBO_COPY.deleteTitle(selectedIds.length)}
        description={
          shared
            ? COMBO_DELETE_COPY.shared
            : paid
              ? COMBO_DELETE_COPY.paid
              : COMBO_DELETE_COPY.created
        }
        cancelLabel={COMBO_DELETE_COPY.cancel}
        confirmLabel={COMBO_DELETE_COPY.confirm}
        danger
        pending={remove.isPending}
        onAfterClose={focusAfterDelete}
        onConfirm={confirmDelete}
      />
    </S.Page>
  );
}
