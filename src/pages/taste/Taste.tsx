import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import EditIcon from '@/assets/icons/edit.svg?react';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import Skeleton from '@/components/Skeleton';
import { toast } from '@/components/Toast';
import TopBar from '@/components/TopBar';
import { queryKeys, toApiError } from '@/lib';
import { generateIdempotencyKey } from '@/lib/idempotency';
import { DISLIKE_ICONS } from '@/pages/onboarding/constants/assets';
import { getMyProfile } from '@/services/mypageService';
import {
  getMyTaste,
  isTasteMock,
  resetMyTaste,
  type TasteProfile,
  updateMyTaste,
  type UpdateTastePayload,
} from '@/services/tasteService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSwipeStore } from '@/stores/useSwipeStore';
import {
  COOKING_LABELS,
  HOUSEHOLD_LABELS,
  TASTE_COPY as C,
  TASTE_ERR,
  TASTE_ERR_MSG,
} from './constants';
import TasteEditSheets, { type EditSheet } from './TasteEditSheets';
import * as S from './Taste.styles';

const PATCH_KEY = [...queryKeys.user.taste(), 'patch'] as const;
const RESET_KEY = [...queryKeys.user.taste(), 'reset'] as const;
const isDefinitive4xx = (e: ReturnType<typeof toApiError>) =>
  e.status !== undefined && e.status >= 400 && e.status < 500 && e.code !== TASTE_ERR.IN_PROGRESS;

export default function Taste() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [sheet, setSheet] = useState<EditSheet | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const patchKeyRef = useRef<{ sig: string; key: string } | null>(null);
  const resetKeyRef = useRef<{ epoch: string; key: string } | null>(null);
  const authName = useAuthStore((s) => s.nickname);

  const mock = import.meta.env.DEV && isTasteMock() ? params.get('mock') : null;
  const tasteKey = mock ? ([...queryKeys.user.taste(), mock] as const) : queryKeys.user.taste();
  const tasteQ = useQuery({
    queryKey: tasteKey,
    queryFn: getMyTaste,
    retry: mock === 'error' ? false : undefined,
  });
  const profileQ = useQuery({
    queryKey: queryKeys.user.me(),
    queryFn: getMyProfile,
    enabled: !authName,
  });

  const invalidate = (all: boolean) => {
    if (all) void qc.invalidateQueries({ queryKey: queryKeys.user.taste() });
    void qc.invalidateQueries({ queryKey: queryKeys.user.summary('taste') });
    void qc.invalidateQueries({ queryKey: queryKeys.home.all });
    void qc.invalidateQueries({ queryKey: [...queryKeys.products.all, 'list'] });
  };

  const patchMut = useMutation({
    mutationKey: PATCH_KEY,
    networkMode: 'always',
    mutationFn: updateMyTaste,
    onSuccess: (updated) => {
      patchKeyRef.current = null;
      qc.setQueryData(tasteKey, updated);
      invalidate(false);
      if (!updated.version) return qc.invalidateQueries({ queryKey: tasteKey });
    },
    onError: (e) => {
      if (isDefinitive4xx(toApiError(e))) patchKeyRef.current = null;
    },
  });
  const resetMut = useMutation({
    mutationKey: RESET_KEY,
    networkMode: 'always',
    mutationFn: resetMyTaste,
    onSuccess: (res) => {
      resetKeyRef.current = null;
      qc.setQueryData<TasteProfile>(tasteKey, (prev) =>
        prev
          ? {
              ...prev,
              epoch: res.epoch,
              cannotEatEntries: prev.cannotEatEntries
                .filter((e) => e.sources.includes('DIRECT'))
                .map((e) => ({ ...e, sources: ['DIRECT'] })),
            }
          : prev,
      );
      useSwipeStore.getState().resetTaste();
      invalidate(true);
    },
    onError: (e) => {
      if (isDefinitive4xx(toApiError(e))) resetKeyRef.current = null;
    },
  });

  const onErr = (err: unknown, fallback: string, close: () => void) => {
    const { code, status } = toApiError(err);
    if (code === TASTE_ERR.CONFLICT || code === TASTE_ERR.STALE) {
      void tasteQ.refetch();
      close();
      return void toast(C.conflictToast, { type: 'danger' });
    }
    if (code === TASTE_ERR.PRECONDITION || status === 428) {
      void tasteQ.refetch({ cancelRefetch: false });
      return void toast(TASTE_ERR_MSG[TASTE_ERR.PRECONDITION], { type: 'danger' });
    }
    toast(TASTE_ERR_MSG[code] ?? fallback, { type: 'danger' });
  };

  const save = (payload: UpdateTastePayload) => {
    const cur = tasteQ.data;
    if (!cur || patchMut.isPending || qc.isMutating({ mutationKey: PATCH_KEY }) > 0) return;
    const sig = JSON.stringify({ version: cur.version, payload });
    const idempotencyKey =
      patchKeyRef.current?.sig === sig ? patchKeyRef.current.key : generateIdempotencyKey();
    patchKeyRef.current = { sig, key: idempotencyKey };
    patchMut.mutate(
      { payload, version: cur.version, idempotencyKey, prevEpoch: cur.epoch },
      {
        onSuccess: () => {
          setSheet(null);
          toast(C.savedToast, { type: 'saved' });
        },
        onError: (e) => onErr(e, C.saveFail, () => setSheet(null)),
      },
    );
  };

  const confirmReset = () => {
    const cur = tasteQ.data;
    if (!cur || resetMut.isPending || qc.isMutating({ mutationKey: RESET_KEY }) > 0) return;
    const commandId =
      resetKeyRef.current?.epoch === cur.epoch ? resetKeyRef.current.key : generateIdempotencyKey();
    resetKeyRef.current = { epoch: cur.epoch, key: commandId };
    resetMut.mutate(
      { expectedEpoch: cur.epoch, commandId },
      {
        onSuccess: () => {
          setResetOpen(false);
          toast(C.resetToast, { type: 'danger' });
        },
        onError: (e) => onErr(e, C.resetFail, () => setResetOpen(false)),
      },
    );
  };

  if (tasteQ.isPending || !tasteQ.data) {
    return (
      <S.Page>
        <TopBar title={C.title} background="gray" />
        <S.Main $center={!tasteQ.isPending} aria-busy={tasteQ.isPending || undefined}>
          {tasteQ.isPending ? (
            <>
              <S.Row $hero>
                <S.Stack $grow>
                  <Skeleton width="9rem" height="1.75rem" />
                  <Skeleton width="12rem" height="1.25rem" />
                </S.Stack>
                <Skeleton shape="circle" width="5rem" height="5rem" />
              </S.Row>
              <Skeleton shape="box" width="100%" height="8.5rem" />
              <Skeleton shape="box" width="100%" height="15rem" />
            </>
          ) : (
            <EmptyState
              pose="surprised"
              title={C.loadErrTitle}
              description={C.loadErrDesc}
              action={{ label: C.retry, onClick: () => void tasteQ.refetch() }}
            />
          )}
        </S.Main>
      </S.Page>
    );
  }

  const taste = tasteQ.data;
  const nickname = authName ?? profileQ.data?.nickname ?? null;
  const rows: readonly [EditSheet, string, string][] = [
    [
      'household',
      C.household,
      taste.householdSize
        ? (HOUSEHOLD_LABELS[taste.householdSize] ?? taste.householdSize)
        : C.unset,
    ],
    [
      'cooking',
      C.cooking,
      taste.cookingFrequency
        ? (COOKING_LABELS[taste.cookingFrequency] ?? taste.cookingFrequency)
        : C.unset,
    ],
  ];
  const allergies = taste.allergy.none
    ? []
    : [
        ...taste.allergy.allergens.map((a) => ({ k: a.allergenCode, n: a.name })),
        ...taste.allergy.customAllergens.map((n) => ({ k: `c:${n}`, n })),
      ];

  return (
    <S.Page>
      <TopBar title={C.title} background="gray" />
      <S.Main>
        <S.Row as="header" $hero>
          <S.Stack $grow>
            <h1>{C.heroTitle(nickname)}</h1>
            <S.Sub $size="m" $tone="sub">
              {C.heroSub}
            </S.Sub>
          </S.Stack>
          <MoleSticker pose="detective" width="5rem" />
        </S.Row>

        <S.Stack as="section">
          <S.Sub as="h2" $tone="label">
            {C.basicInfo}
          </S.Sub>
          <S.Card>
            {rows.map(([key, label, value]) => (
              <S.SettingRow
                key={key}
                type="button"
                aria-label={C.editRowAria(label, value)}
                onClick={() => setSheet(key)}
              >
                <strong>{label}</strong>
                <span>{value}</span>
                <EditIcon aria-hidden />
              </S.SettingRow>
            ))}
          </S.Card>
        </S.Stack>

        <S.Stack as="section">
          <S.Sub as="h2" $tone="label">
            {C.dislikes}
          </S.Sub>
          <S.Card>
            <section>
              <S.Row>
                <S.Stack $gap="s4" $grow>
                  <h3>{C.allergy}</h3>
                  <S.Sub>{C.excludeDesc}</S.Sub>
                </S.Stack>
                <S.EditBtn
                  size="M"
                  aria-label={C.editAria(C.allergy)}
                  onClick={() => setSheet('allergy')}
                >
                  <EditIcon aria-hidden />
                </S.EditBtn>
              </S.Row>
              {allergies.length > 0 ? (
                <S.Chips>
                  {allergies.map((a) => (
                    <S.Pill key={a.k} $allergy>
                      {a.n}
                    </S.Pill>
                  ))}
                </S.Chips>
              ) : (
                <S.Sub>{C.allergyEmpty}</S.Sub>
              )}
            </section>
            <section>
              <S.Row>
                <S.Stack $gap="s4" $grow>
                  <h3>{C.cannotEat}</h3>
                  <S.Sub>{C.excludeDesc}</S.Sub>
                </S.Stack>
                <S.EditBtn
                  size="M"
                  aria-label={C.editAria(C.cannotEat)}
                  onClick={() => setSheet('dislike')}
                >
                  <EditIcon aria-hidden />
                </S.EditBtn>
              </S.Row>
              {taste.cannotEatEntries.length > 0 ? (
                <S.Chips>
                  {taste.cannotEatEntries.map((e) => (
                    <S.Pill key={e.semanticId}>
                      {DISLIKE_ICONS[e.name] && (
                        <img src={DISLIKE_ICONS[e.name]} alt="" aria-hidden />
                      )}
                      {e.name}
                      {e.sources.includes('SWIPE') && !e.sources.includes('DIRECT') && (
                        <small>{C.swipeTag}</small>
                      )}
                    </S.Pill>
                  ))}
                </S.Chips>
              ) : (
                <S.Sub>{C.cannotEatEmpty}</S.Sub>
              )}
            </section>
          </S.Card>
        </S.Stack>

        <S.Sub>{C.note}</S.Sub>
        <S.Stack $gap="s4" $center>
          <S.Link $danger onClick={() => setResetOpen(true)}>
            {C.resetBtn}
          </S.Link>
          <S.Sub>{C.resetHelper}</S.Sub>
        </S.Stack>
      </S.Main>

      <TasteEditSheets
        activeSheet={sheet}
        onClose={() => setSheet(null)}
        taste={taste}
        isPending={patchMut.isPending}
        onSave={save}
      />
      <Modal
        open={resetOpen}
        onOpenChange={(o) => !resetMut.isPending && setResetOpen(o)}
        title={C.resetTitle}
        description={C.resetDesc}
        cancelLabel={C.cancel}
        confirmLabel={C.resetOk}
        danger
        pending={resetMut.isPending}
        onConfirm={confirmReset}
      />
    </S.Page>
  );
}
