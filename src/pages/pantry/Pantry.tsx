import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useSearchParams } from 'react-router';
import ChevronDownIcon from '@/assets/icons/chevron-down.svg?react';
import CloseIcon from '@/assets/icons/close.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import Button from '@/components/Button';
import Chip from '@/components/Chip';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import PageLoading from '@/components/PageLoading';
import TopBar from '@/components/TopBar';
import {
  PANTRY_CATEGORIES,
  PANTRY_COPY,
  PANTRY_LEAVE_COPY,
  PANTRY_TOAST_COPY,
} from '@/constants/pantry';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys } from '@/lib';
import { getPantry, savePantry, type PantryItem } from '@/services/pantryService';
import { toast } from '@/stores/useToastStore';
import { getHistoryIndex, waitForHistorySettle } from '@/utils/history';
import * as S from './Pantry.styles';

const SAVE_KEY = [...queryKeys.pantry.all, 'save'];

const ownedOf = (items: PantryItem[]) => items.filter(({ owned }) => owned).map(({ id }) => id);

const isSameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

export default function Pantry() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const mock = import.meta.env.DEV ? searchParams.get('mock') : null;
  const queryKey = [...queryKeys.pantry.detail(), mock];
  const { data, isPending, refetch } = useQuery({
    queryKey,
    queryFn: () => getPantry({ empty: mock === 'empty' }),
  });

  const [draft, setDraft] = useState<string[] | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ suggestions: true });
  const toggleSection = (id: string) =>
    setCollapsed((current) => ({ ...current, [id]: !current[id] }));
  const savedIds = data ? ownedOf(data) : [];
  const ownedIds = draft ?? savedIds;
  const dirty = draft !== null && !isSameSet(draft, savedIds);
  const suggestions = data?.filter(({ id }) => !ownedIds.includes(id)) ?? [];

  const footerRef = useRef<HTMLDivElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  useToastAbove(footerRef, saveButtonRef, !!data);

  const save = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: (ids: string[]) => savePantry(ids, { fail: mock === 'save-error' }),
    onSuccess: (items) => qc.setQueryData(queryKey, items),
  });

  const onSave = () => {
    if (!dirty || qc.isMutating({ mutationKey: SAVE_KEY }) > 0) return;
    const submitted = ownedIds;
    save.mutate(submitted, {
      onSuccess: () => {
        setDraft((current) => (current && isSameSet(current, submitted) ? null : current));
        toast(PANTRY_TOAST_COPY.saved, { type: 'saved' });
      },
      // 화면을 떠난 뒤 실패하면 다른 화면에 토스트가 뜨지 않게 호출부에서 처리
      onError: () => toast(PANTRY_TOAST_COPY.saveFailed, { type: 'danger' }),
    });
  };

  const toggle = (id: string) =>
    setDraft((current) => {
      const base = current ?? savedIds;
      return base.includes(id) ? base.filter((value) => value !== id) : [...base, id];
    });

  const leavingRef = useRef(false);
  const [pageIndex] = useState(getHistoryIndex);
  const blockedNav = useRef<{ action: string; to: string; delta: number } | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const blocker = useBlocker(({ currentLocation, nextLocation, historyAction }) => {
    const block =
      dirty && !leavingRef.current && currentLocation.pathname !== nextLocation.pathname;
    if (block) {
      // 뒤로 몇 칸 갔는지 기억 (앞으로 가기는 모달 기록이 앞쪽 기록을 지우므로 주소로 이동)
      const nextIndex = getHistoryIndex();
      blockedNav.current = {
        action: historyAction,
        to: `${nextLocation.pathname}${nextLocation.search}`,
        delta: pageIndex !== null && nextIndex !== null ? nextIndex - pageIndex : -1,
      };
    }
    return block;
  });

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    let cancelled = false;
    void waitForHistorySettle().then(() => !cancelled && setLeaveOpen(true));
    return () => {
      cancelled = true;
    };
  }, [blocker]);

  const leaveAnyway = async () => {
    const target = blockedNav.current;
    leavingRef.current = true;
    setLeaveOpen(false);
    await waitForHistorySettle();
    if (blocker.state === 'blocked') blocker.reset();
    if (!target) navigate(-1);
    else if (target.action === 'POP' && target.delta < 0) navigate(target.delta);
    else navigate(target.to, { replace: target.action === 'REPLACE' });
  };

  if (isPending) return <PageLoading />;

  if (!data) {
    return (
      <S.Page>
        <TopBar title={PANTRY_COPY.title} background="gray" />
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={PANTRY_COPY.loadError}
            action={{ label: PANTRY_COPY.retry, onClick: () => refetch() }}
          />
        </S.Centered>
      </S.Page>
    );
  }

  return (
    <S.Page>
      <TopBar title={PANTRY_COPY.title} background="gray" />
      <S.Content>
        <S.Header>
          <S.HeaderText>
            <h1>{PANTRY_COPY.heading}</h1>
            <p>{PANTRY_COPY.description}</p>
          </S.HeaderText>
          <MoleSticker pose="chef" width="5rem" />
        </S.Header>

        {/* TODO: #77에서 조미료 이름 검색과 추가 연결 */}
        <S.Search>
          <SearchIcon aria-hidden />
          {PANTRY_COPY.search}
        </S.Search>

        {ownedIds.length === 0 ? (
          <EmptyState
            pose={null}
            title={PANTRY_COPY.emptyTitle}
            description={PANTRY_COPY.emptyDescription}
          />
        ) : (
          PANTRY_CATEGORIES.map(({ id, label }) => {
            const items = data.filter((item) => item.category === id && ownedIds.includes(item.id));
            if (items.length === 0) return null;
            return (
              <S.Category key={id}>
                <h2>
                  <S.CategoryToggle
                    $open={!collapsed[id]}
                    aria-expanded={!collapsed[id]}
                    aria-controls={`pantry-${id}`}
                    onClick={() => toggleSection(id)}
                  >
                    {label}
                    <span>{items.length}</span>
                    <ChevronDownIcon aria-hidden />
                  </S.CategoryToggle>
                </h2>
                <S.Chips id={`pantry-${id}`} hidden={collapsed[id]}>
                  {items.map((item) => (
                    <Chip
                      key={item.id}
                      state="soft"
                      aria-pressed={undefined}
                      aria-label={PANTRY_COPY.remove(item.name)}
                      trailingIcon={<CloseIcon />}
                      disabled={save.isPending}
                      onClick={() => toggle(item.id)}
                    >
                      {item.name}
                    </Chip>
                  ))}
                </S.Chips>
              </S.Category>
            );
          })
        )}

        {suggestions.length > 0 && (
          <S.Category>
            <h2>
              <S.CategoryToggle
                $open={!collapsed.suggestions}
                aria-expanded={!collapsed.suggestions}
                aria-controls="pantry-suggestions"
                onClick={() => toggleSection('suggestions')}
              >
                {PANTRY_COPY.suggestions}
                <span>{suggestions.length}</span>
                <ChevronDownIcon aria-hidden />
              </S.CategoryToggle>
            </h2>
            <S.Chips id="pantry-suggestions" hidden={collapsed.suggestions}>
              {suggestions.map((item) => (
                <Chip
                  key={item.id}
                  aria-pressed={undefined}
                  aria-label={PANTRY_COPY.add(item.name)}
                  leadingIcon={<PlusIcon />}
                  disabled={save.isPending}
                  onClick={() => toggle(item.id)}
                >
                  {item.name}
                </Chip>
              ))}
            </S.Chips>
          </S.Category>
        )}
      </S.Content>

      <S.Footer ref={footerRef}>
        {/* 저장 중에는 disabled 대신 aria-disabled로 두어 실패해도 포커스가 버튼에 남게 함 (중복 저장은 onSave에서 막음) */}
        <Button
          ref={saveButtonRef}
          disabled={!dirty}
          aria-disabled={save.isPending || undefined}
          onClick={onSave}
        >
          {PANTRY_COPY.save}
        </Button>
      </S.Footer>

      <Modal
        open={leaveOpen}
        onOpenChange={(open) => {
          setLeaveOpen(open);
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
        title={PANTRY_LEAVE_COPY.title}
        description={PANTRY_LEAVE_COPY.description}
        cancelLabel={PANTRY_LEAVE_COPY.stay}
        confirmLabel={PANTRY_LEAVE_COPY.leave}
        danger
        onConfirm={() => void leaveAnyway()}
      />
    </S.Page>
  );
}
