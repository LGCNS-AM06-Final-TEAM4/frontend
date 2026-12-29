import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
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
import Skeleton from '@/components/Skeleton';
import TopBar from '@/components/TopBar';
import {
  PANTRY_CATEGORIES,
  PANTRY_CATEGORY_LABEL,
  PANTRY_COPY,
  PANTRY_LEAVE_COPY,
  PANTRY_TOAST_COPY,
} from '@/constants/pantry';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys } from '@/lib';
import { getPantry, savePantry, searchPantry, type PantryItem } from '@/services/pantryService';
import { toast } from '@/stores/useToastStore';
import { getHistoryIndex, waitForHistorySettle } from '@/utils/history';
import * as S from './Pantry.styles';

const SAVE_KEY = [...queryKeys.pantry.all, 'save'];

const ownedOf = (items: PantryItem[]) => items.filter(({ owned }) => owned).map(({ id }) => id);

const isSameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

const SEARCH_DELAY_MS = 300;
const MAX_NAME_LENGTH = 20;

// 검색어와 겹치는 부분만 강조
const highlight = (name: string, keyword: string) => {
  const start = name.indexOf(keyword);
  if (!keyword || start < 0) return name;
  const end = start + keyword.length;
  return (
    <>
      {name.slice(0, start)}
      <S.Match>{name.slice(start, end)}</S.Match>
      {name.slice(end)}
    </>
  );
};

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
  // 검색이나 직접 추가로 담았지만 아직 저장 전이라 목록에 없는 조미료
  const [added, setAdded] = useState<PantryItem[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ suggestions: true });
  const toggleSection = (id: string) =>
    setCollapsed((current) => ({ ...current, [id]: !current[id] }));
  const savedIds = data ? ownedOf(data) : [];
  const ownedIds = draft ?? savedIds;
  const dirty = draft !== null && !isSameSet(draft, savedIds);
  const suggestions = data?.filter(({ id }) => !ownedIds.includes(id)) ?? [];
  const items = [
    ...(data ?? []),
    ...added.filter(({ id }) => !data?.some((item) => item.id === id)),
  ];

  const searchRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const keyword = input.trim();
  const searching = keyword.length > 0;

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(input.trim()), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [input]);

  const search = useQuery({
    queryKey: [...queryKeys.pantry.search(query), mock],
    queryFn: () => searchPantry(query, { fail: mock === 'search-error' }),
    enabled: query.length > 0,
  });
  // 직접 추가한 조미료처럼 검색 API에 없는 것도 지금 보관함에 있으면 같이 보여 줌
  const results =
    searching && query === keyword && search.data
      ? [
          ...search.data.map((found) => items.find(({ id }) => id === found.id) ?? found),
          ...items.filter(
            ({ id, name }) =>
              ownedIds.includes(id) &&
              name.includes(query) &&
              !search.data.some((found) => found.id === id),
          ),
        ]
      : undefined;

  const footerRef = useRef<HTMLDivElement>(null);
  const saveButtonRef = useRef<HTMLButtonElement>(null);
  useToastAbove(footerRef, saveButtonRef, !!data);

  const save = useMutation({
    mutationKey: SAVE_KEY,
    mutationFn: (ids: string[]) =>
      savePantry(
        items.filter(({ id }) => ids.includes(id)),
        { fail: mock === 'save-error' },
      ),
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

  const addItem = (item: PantryItem) => {
    if (save.isPending) return;
    if (!items.some(({ id }) => id === item.id)) setAdded((current) => [...current, item]);
    setDraft((current) => {
      const base = current ?? savedIds;
      return base.includes(item.id) ? base : [...base, item.id];
    });
  };

  const addCustom = () => {
    if (save.isPending) return;
    addItem({ id: `custom:${keyword}`, name: keyword, category: 'custom', owned: false });
    setCollapsed((current) => ({ ...current, custom: false }));
    setInput('');
  };

  const onSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    searchRef.current?.blur();
  };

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

        <form role="search" onSubmit={onSearchSubmit}>
          <S.Search>
            <S.SearchField>
              <SearchIcon aria-hidden />
              <S.SearchInput
                ref={searchRef}
                type="search"
                value={input}
                placeholder={PANTRY_COPY.search}
                aria-label={PANTRY_COPY.search}
                enterKeyHint="search"
                maxLength={MAX_NAME_LENGTH}
                onChange={(event) => setInput(event.target.value)}
              />
            </S.SearchField>
            {input && (
              <S.ClearButton
                type="button"
                aria-label={PANTRY_COPY.clearSearch}
                onClick={() => {
                  setInput('');
                  searchRef.current?.focus();
                }}
              >
                <CloseIcon aria-hidden />
              </S.ClearButton>
            )}
          </S.Search>
        </form>

        {searching ? (
          search.isError && results === undefined ? (
            <EmptyState
              size="inline"
              pose="surprised"
              title={PANTRY_COPY.searchError}
              action={{ label: PANTRY_COPY.retry, onClick: () => void search.refetch() }}
            />
          ) : !results ? (
            <S.ResultCard aria-busy>
              {[0, 1, 2].map((index) => (
                <li key={index}>
                  <S.ResultSkeleton>
                    <Skeleton width="5rem" height="1.25rem" />
                    <Skeleton width="3rem" height="1rem" />
                  </S.ResultSkeleton>
                </li>
              ))}
            </S.ResultCard>
          ) : results.length === 0 ? (
            <EmptyState
              size="inline"
              pose="detective"
              title={PANTRY_COPY.noResults}
              description={PANTRY_COPY.noResultsHint}
              action={{ label: PANTRY_COPY.addCustom(keyword), onClick: addCustom }}
            />
          ) : (
            <S.ResultCard>
              {results.map((item) => {
                const isAdded = ownedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <S.ResultRow
                      $added={isAdded}
                      aria-label={
                        isAdded
                          ? PANTRY_COPY.alreadyAddedLabel(item.name)
                          : PANTRY_COPY.add(item.name)
                      }
                      disabled={save.isPending}
                      onClick={() =>
                        isAdded ? toast(PANTRY_TOAST_COPY.alreadyAdded) : addItem(item)
                      }
                    >
                      <S.ResultText>
                        <strong>
                          {isAdded ? <S.Match>{item.name}</S.Match> : highlight(item.name, query)}
                        </strong>
                        <span>{PANTRY_CATEGORY_LABEL[item.category]}</span>
                      </S.ResultText>
                      {isAdded ? (
                        <S.Tag>{PANTRY_COPY.alreadyAdded}</S.Tag>
                      ) : (
                        <S.AddIcon>
                          <PlusIcon aria-hidden />
                        </S.AddIcon>
                      )}
                    </S.ResultRow>
                  </li>
                );
              })}
            </S.ResultCard>
          )
        ) : ownedIds.length === 0 ? (
          <EmptyState
            pose={null}
            title={PANTRY_COPY.emptyTitle}
            description={PANTRY_COPY.emptyDescription}
          />
        ) : (
          PANTRY_CATEGORIES.map(({ id, label }) => {
            const owned = items.filter(
              (item) => item.category === id && ownedIds.includes(item.id),
            );
            if (owned.length === 0) return null;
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
                    <span>{owned.length}</span>
                    <ChevronDownIcon aria-hidden />
                  </S.CategoryToggle>
                </h2>
                <S.Chips id={`pantry-${id}`} hidden={collapsed[id]}>
                  {owned.map((item) => (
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

        {!searching && suggestions.length > 0 && (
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
