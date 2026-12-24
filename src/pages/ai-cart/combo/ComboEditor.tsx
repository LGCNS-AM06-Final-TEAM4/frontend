import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { generatePath, useBlocker, useNavigate } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import CheckIcon from '@/assets/icons/check.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import Button from '@/components/Button';
import IconButton from '@/components/IconButton';
import Modal from '@/components/Modal';
import { COMBO_EDIT_COPY, COMBO_LEAVE_COPY, COMBO_TOAST_COPY } from '@/constants/aiCombo';
import { ROUTES } from '@/constants/routes';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useToastAbove } from '@/hooks/useToastAbove';
import { queryKeys, toApiError } from '@/lib';
import {
  addComboToCart,
  buyCombo,
  type Combo,
  type ComboDraft,
  saveToMyCombos,
  updateCombo,
} from '@/services/comboService';
import { toast } from '@/stores/useToastStore';
import BudgetStepper from './BudgetStepper';
import * as S from './ComboEditor.styles';
import ComboItemRow from './ComboItemRow';
import SaveStatus from './SaveStatus';
import TitleField from './TitleField';

type SaveMock = 'save-error' | 'conflict' | null;

const HISTORY_SETTLE_MS = 150;

const waitForHistorySettle = () =>
  new Promise<void>((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', done);
      resolve();
    };
    const timer = window.setTimeout(done, HISTORY_SETTLE_MS);
    window.addEventListener('popstate', done);
  });

interface ComboEditorProps {
  combo: Combo;
  saveMock: SaveMock;
  warnAllergy: boolean;
  onConflict: () => void;
}

export default function ComboEditor({
  combo,
  saveMock,
  warnAllergy,
  onConflict,
}: ComboEditorProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const detailKey = queryKeys.combos.detail(combo.id);
  const [draft, setDraft] = useState<ComboDraft>({
    title: combo.title,
    budgetStep: combo.budgetStep,
  });
  const version = useRef(combo.version);
  const conflicted = useRef(false);
  const [recovering, setRecovering] = useState(false);
  const mounted = useRef(true);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const footerAreaRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  useToastAbove(footerAreaRef, footerRef);

  const { status, flush, retry, hasPending } = useAutoSave(draft, {
    save: (value) =>
      updateCombo(combo.id, { ...value, version: version.current }, { mock: saveMock }),
    onSaved: (saved) => {
      version.current = saved.version;
      queryClient.setQueryData(detailKey, saved);
    },
    onConflict: () => {
      conflicted.current = true;
      setRecovering(true);
      onConflict();
    },
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const allergyWarned = useRef(false);
  useEffect(() => {
    if (!warnAllergy || allergyWarned.current) return;
    allergyWarned.current = true;
    const warned = combo.sections.flatMap(({ items }) => items).find(({ allergen }) => allergen);
    if (!warned?.allergen) return;
    // TODO: 2.9.16 토스트에 바꾸기 버튼을 달아 교체 시트(S-09) 연결
    toast(COMBO_TOAST_COPY.allergy(warned.name, warned.allergen), { type: 'danger' });
  }, [combo.sections, warnAllergy]);

  const { mutate: saveMine, isPending: savingMine } = useMutation({
    mutationFn: () => saveToMyCombos(combo.id),
    onSuccess: () => {
      queryClient.setQueryData<Combo>(detailKey, (cached) =>
        cached ? { ...cached, savedToMyCombos: true } : cached,
      );
      toast(COMBO_TOAST_COPY.savedToMyCombos, {
        type: 'positive',
        // TODO: 나만의 조합 화면이 생기면 그 경로로 교체
        action: { label: COMBO_TOAST_COPY.viewMyCombos, onClick: () => navigate(ROUTES.MYPAGE) },
      });
    },
    onError: (error) => toast(toApiError(error).message, { type: 'danger' }),
  });

  const saveBeforeLeave = async () => {
    await flush();
    if (conflicted.current) return false;
    if (hasPending()) {
      toast(COMBO_TOAST_COPY.saveBeforeLeave, { type: 'danger' });
      return false;
    }
    return true;
  };

  const { mutate: putInCart, isPending: addingToCart } = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      if (!(await saveBeforeLeave())) return false;
      await addComboToCart(combo.id);
      return true;
    },
    onSuccess: (done) => done && mounted.current && navigate(ROUTES.AI_CART_DONE),
    onError: (error) => toast(toApiError(error).message, { type: 'danger' }),
  });

  const { mutate: buyNow, isPending: buying } = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      if (!(await saveBeforeLeave())) return null;
      return buyCombo(combo.id);
    },
    onSuccess: (order) =>
      order &&
      mounted.current &&
      navigate(generatePath(ROUTES.ORDER_COMPLETE, { orderId: order.orderId })),
    onError: (error) => toast(toApiError(error).message, { type: 'danger' }),
  });

  const leaving = addingToCart || buying;
  const locked = leaving || recovering;

  const leavingAnyway = useRef(false);
  const blockedNav = useRef<{ action: string; to: string } | null>(null);
  const blocker = useBlocker(({ currentLocation, nextLocation, historyAction }) => {
    const block =
      !leavingAnyway.current &&
      currentLocation.pathname !== nextLocation.pathname &&
      (hasPending() || conflicted.current);
    if (block) {
      blockedNav.current = {
        action: historyAction,
        to: `${nextLocation.pathname}${nextLocation.search}`,
      };
    }
    return block;
  });

  const leaveAnyway = async () => {
    const target = blockedNav.current;
    leavingAnyway.current = true;
    setLeaveOpen(false);
    await waitForHistorySettle();
    if (blocker.state === 'blocked') blocker.reset();
    if (!target || target.action === 'POP') navigate(-1);
    else navigate(target.to, { replace: target.action === 'REPLACE' });
  };

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    let cancelled = false;
    void flush().then(async () => {
      if (cancelled) return;
      if (!conflicted.current && !hasPending()) {
        blocker.proceed();
        return;
      }
      await waitForHistorySettle();
      if (!cancelled) setLeaveOpen(true);
    });
    return () => {
      cancelled = true;
    };
  }, [blocker, flush, hasPending]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!hasPending() && !conflicted.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasPending]);
  const price =
    draft.budgetStep === combo.budgetStep ? combo.totalPrice : combo.budgetSteps[draft.budgetStep];
  const lastIngredientIndex = combo.sections.reduce(
    (last, { addLabel }, index) => (addLabel === 'ingredient' ? index : last),
    -1,
  );

  // TODO: 2.9.16 교체, 빼기, 추가 시트 연결
  const openSheet = () => undefined;

  return (
    <S.Page>
      <S.Hero>
        {combo.image && <S.HeroImage src={combo.image} alt="" />}
        <S.Scrim aria-hidden />
        <S.Actions>
          <IconButton size="M" aria-label={COMBO_EDIT_COPY.back} onClick={() => navigate(-1)}>
            <BackIcon aria-hidden />
          </IconButton>
          <S.SaveButton
            type="button"
            $saved={combo.savedToMyCombos}
            disabled={savingMine || combo.savedToMyCombos}
            onClick={() => saveMine()}
          >
            <S.SavePill $saved={combo.savedToMyCombos}>
              {combo.savedToMyCombos && <CheckIcon aria-hidden />}
              {combo.savedToMyCombos
                ? COMBO_EDIT_COPY.savedToMyCombos
                : COMBO_EDIT_COPY.saveToMyCombos}
            </S.SavePill>
          </S.SaveButton>
        </S.Actions>
      </S.Hero>

      <S.Sheet>
        <TitleField
          title={draft.title}
          status={<SaveStatus status={status} onRetry={retry} />}
          disabled={locked}
          onChange={(title) => setDraft((prev) => ({ ...prev, title }))}
        />
        <BudgetStepper
          price={price}
          steps={combo.budgetSteps}
          step={draft.budgetStep}
          reason={combo.reason}
          disabled={locked}
          onStepChange={(budgetStep) => setDraft((prev) => ({ ...prev, budgetStep }))}
        />

        {combo.sections.map((section, index) => (
          <Fragment key={section.id}>
            <S.Divider />
            <S.SectionHeader>
              {section.label && <S.SectionLabel>{section.label}</S.SectionLabel>}
              <S.SectionTitle>{section.title}</S.SectionTitle>
            </S.SectionHeader>
            <S.ItemList>
              {section.items.map((item) => (
                <ComboItemRow key={item.id} item={item} onSwap={openSheet} onRemove={openSheet} />
              ))}
            </S.ItemList>
            <S.AddRow type="button" onClick={openSheet}>
              <PlusIcon aria-hidden />
              {section.addLabel === 'ingredient'
                ? COMBO_EDIT_COPY.addIngredient
                : COMBO_EDIT_COPY.addProduct}
            </S.AddRow>
            {index === lastIngredientIndex && combo.pantryExcluded.length > 0 && (
              <S.Pantry>
                <S.PantryTitle>{COMBO_EDIT_COPY.pantryExcluded}</S.PantryTitle>
                <S.Tags>
                  {combo.pantryExcluded.map((name) => (
                    <S.Tag key={name}>{name}</S.Tag>
                  ))}
                </S.Tags>
              </S.Pantry>
            )}
          </Fragment>
        ))}
      </S.Sheet>

      <S.FooterArea ref={footerAreaRef}>
        <S.Footer ref={footerRef}>
          <Button variant="secondary" disabled={leaving} onClick={() => putInCart()}>
            {COMBO_EDIT_COPY.addToCart}
          </Button>
          <Button disabled={leaving} onClick={() => buyNow()}>
            {COMBO_EDIT_COPY.buyNow}
          </Button>
        </S.Footer>
      </S.FooterArea>

      <Modal
        open={leaveOpen}
        onOpenChange={(open) => {
          setLeaveOpen(open);
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
        title={COMBO_LEAVE_COPY.title}
        description={COMBO_LEAVE_COPY.description}
        cancelLabel={COMBO_LEAVE_COPY.stay}
        confirmLabel={COMBO_LEAVE_COPY.leave}
        danger
        onConfirm={() => void leaveAnyway()}
      />
    </S.Page>
  );
}
