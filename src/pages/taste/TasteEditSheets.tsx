import { type FormEvent, useEffect, useRef, useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import CloseIcon from '@/assets/icons/close.svg?react';
import SearchIcon from '@/assets/icons/search.svg?react';
import BottomSheet from '@/components/BottomSheet';
import Button from '@/components/Button';
import Checkbox from '@/components/Checkbox';
import Chip from '@/components/Chip';
import EmptyState from '@/components/EmptyState';
import IconButton from '@/components/IconButton';
import Skeleton from '@/components/Skeleton';
import { toast } from '@/components/Toast';
import {
  COOKING_FREQUENCIES,
  DISLIKED_INGREDIENT_OPTIONS,
  HOUSEHOLD_SIZES,
} from '@/constants/onboarding';
import { queryKeys } from '@/lib';
import { DISLIKE_ICONS } from '@/pages/onboarding/constants/assets';
import {
  ALLERGEN_CATALOG,
  type AllergenOption,
  getCannotEatOptions,
  isTasteMock,
  searchAllergens,
  type TasteProfile,
  type UpdateTastePayload,
} from '@/services/tasteService';
import { MAX_CUSTOM_ALLERGY, TASTE_COPY as C } from './constants';
import * as S from './Taste.styles';

export type EditSheet = 'household' | 'cooking' | 'allergy' | 'dislike';
interface Props {
  activeSheet: EditSheet | null;
  onClose: () => void;
  taste: TasteProfile;
  isPending: boolean;
  onSave: (payload: UpdateTastePayload) => void;
}

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((v) => b.includes(v));
const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
const directIdsOf = (t: TasteProfile) =>
  t.cannotEatEntries.filter((e) => e.sources.includes('DIRECT')).map((e) => e.semanticId);
const normalizeCustom = (s: string) =>
  s
    .normalize('NFC')
    .replace(/[\p{Cc}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
const META: Record<EditSheet, [string, string]> = {
  household: [C.household, C.householdDesc],
  cooking: [C.cooking, C.cookingDesc],
  allergy: [C.allergy, C.allergyDesc],
  dislike: [C.cannotEat, C.cannotEatDesc],
};
const CHIP_SKELETONS = ['4.25rem', '5rem', '3.75rem', '5.5rem', '4.5rem', '4rem'] as const;
const SEARCH_DELAY_MS = 300;

export default function TasteEditSheets({ activeSheet, onClose, taste, isPending, onSave }: Props) {
  const qc = useQueryClient();
  const [prevSheet, setPrevSheet] = useState<EditSheet | null>(null);
  const [sheet, setSheet] = useState<EditSheet>('household');
  const [draft, setDraft] = useState({
    single: null as string | null,
    codes: [] as string[],
    customs: [] as string[],
    dislikes: [] as string[],
  });
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [custom, setCustom] = useState('');
  const [more, setMore] = useState(false);
  const [pickedNames, setPickedNames] = useState<Record<string, string>>({});
  const searchRef = useRef<HTMLInputElement>(null);

  if (activeSheet !== prevSheet) {
    setPrevSheet(activeSheet);
    if (activeSheet) {
      setSheet(activeSheet);
      setDraft({
        single: activeSheet === 'household' ? taste.householdSize : taste.cookingFrequency,
        codes: taste.allergy.allergens.map((a) => a.allergenCode),
        customs: [...taste.allergy.customAllergens],
        dislikes: directIdsOf(taste),
      });
      setKeyword('');
      setDebouncedKeyword('');
      setCustom('');
      setMore(false);
      setPickedNames({});
    }
  }

  useEffect(() => {
    const trimmed = keyword.trim();
    if (activeSheet !== 'allergy' || !trimmed) return;
    const timer = window.setTimeout(() => setDebouncedKeyword(trimmed), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [activeSheet, keyword]);

  const q = debouncedKeyword;
  const allergenQ = useQuery({
    queryKey: queryKeys.user.allergens(q),
    queryFn: () => searchAllergens(q),
    enabled: activeSheet === 'allergy',
    placeholderData: keepPreviousData,
  });
  const dislikeQ = useQuery({
    queryKey: [...queryKeys.onboarding.options(), 'cannot-eat'] as const,
    queryFn: getCannotEatOptions,
    enabled: activeSheet === 'dislike',
  });

  const realApi = !isTasteMock();
  const mockCatalog = realApi ? [] : ALLERGEN_CATALOG;
  const allergenErr = allergenQ.isError;
  const allergenLoading = realApi && allergenQ.isPending && !allergenQ.isPlaceholderData;
  const catalog = allergenErr ? [] : (allergenQ.data ?? mockCatalog);
  const fullCatalog =
    qc.getQueryData<AllergenOption[]>(queryKeys.user.allergens('')) ?? mockCatalog;
  const extra = catalog.filter((i) => !i.isMajor).length;
  const visible = q || more ? catalog : catalog.filter((i) => i.isMajor);
  const names = new Map<string, string>([
    ...Object.entries(pickedNames),
    ...[...fullCatalog, ...catalog, ...taste.allergy.allergens].map((i): [string, string] => [
      i.allergenCode,
      i.name,
    ]),
  ]);
  const dislikeLoading = realApi && dislikeQ.isPending;
  const dislikeErr = realApi && dislikeQ.isError;
  const baseDislikeOpts = dislikeQ.data ?? (realApi ? [] : DISLIKED_INGREDIENT_OPTIONS);
  const dislikeOpts = [
    ...baseDislikeOpts,
    ...taste.cannotEatEntries
      .filter(
        (e) =>
          e.sources.includes('DIRECT') &&
          !baseDislikeOpts.some((opt) => opt.semanticId === e.semanticId),
      )
      .map((e) => ({ semanticId: e.semanticId, name: e.name })),
  ];
  const swipeOnly = taste.cannotEatEntries.filter(
    (e) => e.sources.includes('SWIPE') && !e.sources.includes('DIRECT'),
  );
  const origCodes = taste.allergy.allergens.map((a) => a.allergenCode);
  const active = activeSheet ?? sheet;

  const dirty =
    active === 'household'
      ? Boolean(draft.single) && draft.single !== taste.householdSize
      : active === 'cooking'
        ? Boolean(draft.single) && draft.single !== taste.cookingFrequency
        : active === 'allergy'
          ? !sameSet(draft.codes, origCodes) ||
            !sameSet(draft.customs, taste.allergy.customAllergens)
          : !sameSet(draft.dislikes, directIdsOf(taste));
  const saveDisabled =
    !activeSheet || !dirty || isPending || (active === 'dislike' && (dislikeLoading || dislikeErr));

  const save = () => {
    if (saveDisabled) return;
    if (active === 'household' && draft.single) onSave({ householdSize: draft.single });
    else if (active === 'cooking' && draft.single) onSave({ cookingFrequency: draft.single });
    else if (active === 'allergy') {
      onSave({
        allergy: {
          none: !draft.codes.length && !draft.customs.length,
          allergenCodes: draft.codes,
          customAllergens: draft.customs,
        },
      });
    } else onSave({ cannotEatSemanticIds: draft.dislikes });
  };

  const addCustom = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = normalizeCustom(custom).slice(0, MAX_CUSTOM_ALLERGY);
    if (!val) return;
    const hit = [...fullCatalog, ...catalog].find(
      (i) => normalizeCustom(i.name).toLowerCase() === val.toLowerCase(),
    );
    if (hit) {
      if (draft.codes.includes(hit.allergenCode)) return void toast(C.dupToast);
      setPickedNames((p) =>
        p[hit.allergenCode] === hit.name ? p : { ...p, [hit.allergenCode]: hit.name },
      );
      setDraft((d) => ({ ...d, codes: [...d.codes, hit.allergenCode] }));
    } else {
      if (draft.customs.some((c) => normalizeCustom(c) === val)) return void toast(C.dupToast);
      setDraft((d) => ({ ...d, customs: [...d.customs, val] }));
    }
    setCustom('');
  };

  const isNone = !draft.codes.length && !draft.customs.length;
  const noRes =
    Boolean(q) &&
    !allergenQ.isFetching &&
    !allergenQ.isPlaceholderData &&
    !allergenQ.isError &&
    !visible.length;
  const [title, desc] = META[active];
  const opts = active === 'household' ? HOUSEHOLD_SIZES : COOKING_FREQUENCIES;
  const toggleCode = (c: string, name?: string) => {
    if (name) setPickedNames((p) => (p[c] === name ? p : { ...p, [c]: name }));
    setDraft((d) => ({ ...d, codes: toggle(d.codes, c) }));
  };
  const rmCustom = (n: string) =>
    setDraft((d) => ({ ...d, customs: d.customs.filter((x) => x !== n) }));

  return (
    <BottomSheet
      open={!!activeSheet}
      onOpenChange={(o) => !o && !isPending && onClose()}
      title={title}
      description={desc}
      action={{ label: C.save, onClick: save, disabled: saveDisabled }}
    >
      {(active === 'household' || active === 'cooking') && (
        <S.Chips role="group" aria-label={title}>
          {opts.map(({ value: v, label }) => (
            <Chip
              key={v}
              state={draft.single === v ? 'selected' : 'default'}
              disabled={isPending}
              onClick={() => setDraft((d) => ({ ...d, single: v }))}
            >
              {label}
            </Chip>
          ))}
        </S.Chips>
      )}

      {active === 'allergy' && (
        <>
          <S.SearchRow>
            <SearchIcon aria-hidden />
            <S.Input
              ref={searchRef}
              type="search"
              value={keyword}
              placeholder={C.searchPh}
              aria-label={C.searchAria}
              disabled={isPending}
              onChange={(e) => {
                const next = e.target.value;
                setKeyword(next);
                if (!next.trim()) setDebouncedKeyword('');
              }}
            />
            {keyword && (
              <IconButton
                aria-label={C.clearSearch}
                onClick={() => {
                  setKeyword('');
                  setDebouncedKeyword('');
                  searchRef.current?.focus();
                }}
              >
                <CloseIcon aria-hidden />
              </IconButton>
            )}
          </S.SearchRow>

          {allergenErr ? (
            <EmptyState
              size="inline"
              pose={null}
              title={C.allergenErrTitle}
              description={C.loadErrDesc}
              action={{ label: C.retry, onClick: () => void allergenQ.refetch() }}
            />
          ) : allergenLoading ? (
            <S.Chips aria-busy>
              {CHIP_SKELETONS.map((w, i) => (
                <Skeleton key={i} width={w} height="2.25rem" />
              ))}
            </S.Chips>
          ) : noRes ? (
            <EmptyState
              size="inline"
              pose={null}
              title={C.noResults}
              description={C.noResultsHint}
            />
          ) : (
            <S.Chips role="group" aria-label={C.allergy}>
              {visible.map(({ allergenCode: c, name }) => (
                <Chip
                  key={c}
                  state={draft.codes.includes(c) ? 'selected' : 'default'}
                  disabled={isPending}
                  onClick={() => toggleCode(c, name)}
                >
                  {name}
                </Chip>
              ))}
            </S.Chips>
          )}

          {!allergenErr && !allergenLoading && !q && extra > 0 && (
            <S.Link aria-expanded={more} onClick={() => setMore((p) => !p)}>
              {more ? C.moreClose : C.moreOpen(extra)}
            </S.Link>
          )}

          <S.Stack as="form" onSubmit={addCustom}>
            <S.Sub as="label" $tone="label" htmlFor="taste-custom-allergy">
              {C.customLabel}
            </S.Sub>
            <S.Row>
              <S.Input
                $boxed
                id="taste-custom-allergy"
                value={custom}
                maxLength={MAX_CUSTOM_ALLERGY}
                placeholder={C.customPh}
                disabled={isPending}
                onChange={(e) => setCustom(e.target.value)}
              />
              <Button size="M" type="submit" disabled={isPending || !custom.trim()}>
                {C.add}
              </Button>
            </S.Row>
          </S.Stack>

          {!isNone && (
            <S.Chips $wrap aria-label={C.selectedAllergiesAria}>
              {draft.codes.map((c) => {
                const n = names.get(c) ?? c;
                return (
                  <Chip
                    key={`s:${c}`}
                    size="S"
                    state="soft"
                    trailingIcon={<CloseIcon />}
                    aria-label={C.removeAria(n)}
                    disabled={isPending}
                    onClick={() => toggleCode(c)}
                  >
                    {n}
                  </Chip>
                );
              })}
              {draft.customs.map((n) => (
                <Chip
                  key={`c:${n}`}
                  size="S"
                  state="soft"
                  trailingIcon={<CloseIcon />}
                  aria-label={C.removeAria(n)}
                  disabled={isPending}
                  onClick={() => rmCustom(n)}
                >
                  {n}
                </Chip>
              ))}
            </S.Chips>
          )}

          <S.Row $minH="2.75rem">
            <Checkbox
              id="taste-no-allergy"
              aria-label={C.allergyEmpty}
              checked={isNone}
              disabled={isPending}
              onChange={(ok) => ok && setDraft((d) => ({ ...d, codes: [], customs: [] }))}
            />
            <label htmlFor="taste-no-allergy">{C.allergyEmpty}</label>
          </S.Row>
        </>
      )}

      {active === 'dislike' && (
        <>
          {dislikeLoading ? (
            <S.Chips aria-busy>
              {CHIP_SKELETONS.map((w, i) => (
                <Skeleton key={i} width={w} height="2.25rem" />
              ))}
            </S.Chips>
          ) : dislikeErr ? (
            <EmptyState
              size="inline"
              pose={null}
              title={C.dislikeErrTitle}
              description={C.loadErrDesc}
              action={{ label: C.retry, onClick: () => void dislikeQ.refetch() }}
            />
          ) : (
            <>
              <S.Chips role="group" aria-label={C.cannotEat}>
                {dislikeOpts.map(({ semanticId: id, name }) => (
                  <Chip
                    key={id}
                    state={draft.dislikes.includes(id) ? 'selected' : 'default'}
                    leadingIcon={
                      DISLIKE_ICONS[name] ? (
                        <img src={DISLIKE_ICONS[name]} alt="" aria-hidden />
                      ) : undefined
                    }
                    disabled={isPending}
                    onClick={() => setDraft((d) => ({ ...d, dislikes: toggle(d.dislikes, id) }))}
                  >
                    {name}
                  </Chip>
                ))}
              </S.Chips>
              {swipeOnly.length > 0 && (
                <S.Sub $tone="sub" $box>
                  {swipeOnly.map((e) => e.name).join(', ')}: {C.swipeHint}
                </S.Sub>
              )}
            </>
          )}
        </>
      )}
    </BottomSheet>
  );
}
