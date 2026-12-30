import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Fragment, useEffect, useRef, useState } from 'react';
import { generatePath, useBlocker, useNavigate } from 'react-router';
import CheckIcon from '@/assets/icons/check.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import Button from '@/components/Button';
import Modal from '@/components/Modal';
import TopBar from '@/components/TopBar';
import { COMBO_EDIT_COPY, COMBO_LEAVE_COPY, COMBO_TOAST_COPY } from '@/constants/aiCombo';
import { ROUTES } from '@/constants/routes';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useToastAbove } from '@/hooks/useToastAbove';
import { ApiError, CLIENT_ERROR_CODE, queryKeys, toApiError } from '@/lib';
import { DEFAULT_MESSAGE } from '@/lib/apiError';
import { generateIdempotencyKey } from '@/lib/idempotency';
import {
  addComboToCart,
  buyCombo,
  type Combo,
  type ComboCandidate,
  type ComboDraft,
  type ComboProduct,
  saveToMyCombos,
  activeProductIds,
  sumItems,
  updateCombo,
} from '@/services/comboService';
import { useCartStore } from '@/stores/useCartStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { toast } from '@/stores/useToastStore';
import { waitForHistorySettle } from '@/utils/history';
import { pickFallbackImage } from '@/utils/comboImage';
import BudgetStepper from './BudgetStepper';
import * as S from './ComboEditor.styles';
import ComboItemRow from './ComboItemRow';
import AddSheet from './AddSheet';
import SaveStatus from './SaveStatus';
import SwapSheet from './SwapSheet';
import TitleField from './TitleField';

type SaveMock = 'save-error' | 'conflict' | null;

const withSavedIds = (draft: ComboDraft, saved: Combo): ComboDraft => {
  let changed = false;
  const sections = draft.sections.map((section) => {
    const savedItems = saved.sections.find(({ id }) => id === section.id)?.items ?? [];
    const draftIds = new Set(section.items.map(({ id }) => id));
    const unclaimed = savedItems.filter(({ id }) => !draftIds.has(id));
    const items = section.items.map((item) => {
      if (savedItems.some(({ id }) => id === item.id)) return item;
      const match = unclaimed.findIndex(({ productId }) => productId === item.productId);
      if (match < 0) return item;
      const [claimed] = unclaimed.splice(match, 1);
      changed = true;
      return { ...item, id: claimed.id };
    });
    return { ...section, items };
  });
  return changed ? { ...draft, sections } : draft;
};

const toComboProduct = (candidate: ComboCandidate, quantity = 1): ComboProduct => ({
  id: `ci-${candidate.productId}-${Date.now()}`,
  productId: candidate.productId,
  name: candidate.name,
  price: candidate.price,
  quantity,
  image: candidate.image,
  allergen: candidate.allergen,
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
    sections: combo.sections.map(({ id, items }) => ({ id, items })),
  });
  const [swapTarget, setSwapTarget] = useState<{ sectionId: string; item: ComboProduct } | null>(
    null,
  );
  const [swapOpen, setSwapOpen] = useState(false);
  const [addSectionId, setAddSectionId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [composedStep, setComposedStep] = useState(combo.budgetStep);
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
      void queryClient.invalidateQueries({
        queryKey: saved.savedToMyCombos ? queryKeys.myCombos.all : queryKeys.myCombos.drafts(),
      });
      if (saved.savedToMyCombos)
        void queryClient.invalidateQueries({ queryKey: queryKeys.comboDetail.detail(saved.id) });
      if (saved.budgetStep === composedStep) {
        setDraft((prev) => withSavedIds(prev, saved));
        return;
      }
      const previousStep = composedStep;
      setComposedStep(saved.budgetStep);
      setDraft((prev) => {
        if (prev.budgetStep === saved.budgetStep) {
          return { ...prev, sections: saved.sections.map(({ id, items }) => ({ id, items })) };
        }
        if (prev.budgetStep === previousStep) {
          return { ...withSavedIds(prev, saved), budgetStep: saved.budgetStep };
        }
        return prev;
      });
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
    const isWarned = ({ allergen, removed }: ComboProduct) => !!allergen && !removed;
    const section = combo.sections.find(({ items }) => items.some(isWarned));
    const warned = section?.items.find(isWarned);
    if (!section || !warned?.allergen) return;
    toast(COMBO_TOAST_COPY.allergy(warned.name, warned.allergen), {
      type: 'danger',
      action: {
        label: COMBO_TOAST_COPY.swapAllergen,
        onClick: () => {
          setSwapTarget({ sectionId: section.id, item: warned });
          setSwapOpen(true);
        },
      },
    });
  }, [combo.sections, warnAllergy]);

  const saveMineKey = [...detailKey, 'save-mine'];
  const { mutate: saveMine, isPending: savingMine } = useMutation({
    mutationKey: saveMineKey,
    mutationFn: async () => {
      if (!(await saveBeforeLeave())) return false;
      await saveToMyCombos(combo.id);
      return true;
    },
    onSuccess: (saved) => {
      if (!saved) return;
      queryClient.setQueryData<Combo>(detailKey, (cached) =>
        cached ? { ...cached, savedToMyCombos: true } : cached,
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.myCombos.all });
    },
  });

  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(
    () => () => {
      void flushRef.current().catch(() => undefined);
    },
    [],
  );

  const onSaveMine = () => {
    if (combo.savedToMyCombos || queryClient.isMutating({ mutationKey: saveMineKey }) > 0) return;
    saveMine(undefined, {
      onSuccess: (saved) =>
        saved &&
        toast(COMBO_TOAST_COPY.savedToMyCombos, {
          type: 'positive',
          action: {
            label: COMBO_TOAST_COPY.viewMyCombos,
            onClick: () => navigate(ROUTES.MY_PICKLIST),
          },
        }),
      onError: (error) => toast(toApiError(error).message, { type: 'danger' }),
    });
  };

  const saveBeforeLeave = async () => {
    const session = useAuthStore.getState().sessionGeneration;
    await flush();
    if (conflicted.current) return false;
    if (hasPending()) {
      toast(COMBO_TOAST_COPY.saveBeforeLeave, { type: 'danger' });
      return false;
    }
    if (useAuthStore.getState().sessionGeneration !== session) {
      throw new ApiError(
        CLIENT_ERROR_CODE.SESSION_CHANGED,
        DEFAULT_MESSAGE[CLIENT_ERROR_CODE.SESSION_CHANGED],
      );
    }
    return true;
  };

  const cartKey = [...detailKey, 'cart'];
  const buyKey = [...detailKey, 'buy'];
  const isLeaving = () =>
    queryClient.isMutating({ mutationKey: cartKey }) +
      queryClient.isMutating({ mutationKey: buyKey }) >
    0;

  const { mutate: putInCart, isPending: addingToCart } = useMutation({
    mutationKey: cartKey,
    networkMode: 'always',
    mutationFn: async () => {
      if (empty || !(await saveBeforeLeave())) return null;
      return addComboToCart(combo.id);
    },
    onSuccess: (added) => {
      if (!added) return;
      useCartStore.getState().setCount(added.cartCount);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      if (mounted.current) {
        navigate(ROUTES.AI_CART_DONE, { state: { title: added.title, count: added.itemCount } });
      }
    },
  });

  const buyKeyRef = useRef<string | null>(null);
  const { mutate: buyNow, isPending: buying } = useMutation({
    mutationKey: buyKey,
    networkMode: 'always',
    mutationFn: async () => {
      if (empty || !(await saveBeforeLeave())) return null;
      buyKeyRef.current ??= generateIdempotencyKey();
      return buyCombo(combo.id, { idempotencyKey: buyKeyRef.current });
    },
    onSuccess: (order) => {
      if (!order) return;
      buyKeyRef.current = null;
      void queryClient.invalidateQueries({ queryKey: queryKeys.myCombos.all });
      if (mounted.current) {
        leavingAnyway.current = true;
        navigate(
          `${generatePath(ROUTES.COMBO_DETAIL, { comboId: order.purchaseCombinationId })}?type=PURCHASED`,
          {
            replace: true,
          },
        );
        navigate(generatePath(ROUTES.ORDER_COMPLETE, { orderId: order.orderId }), {
          state: { kind: 'combo' },
        });
      }
    },
    onError: (error) => {
      const { status, code } = toApiError(error);
      if (status !== undefined && status >= 400 && status < 500 && code !== 'COMMAND_IN_PROGRESS') {
        buyKeyRef.current = null;
      }
    },
  });

  const showError = (error: unknown) => toast(toApiError(error).message, { type: 'danger' });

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
  const composing = draft.budgetStep !== composedStep;
  const price = composing
    ? (combo.budgetSteps[draft.budgetStep] ?? sumItems(draft.sections))
    : sumItems(draft.sections);
  const activeIds = activeProductIds(draft.sections);
  const empty = activeIds.length === 0;
  const itemsLocked = locked || composing;
  const lastIngredientIndex = combo.sections.reduce(
    (last, { addLabel }, index) => (addLabel === 'ingredient' ? index : last),
    -1,
  );
  const itemsOf = (sectionId: string) =>
    draft.sections.find(({ id }) => id === sectionId)?.items ?? [];
  const addSection = combo.sections.find(({ id }) => id === addSectionId);

  const updateItems = (sectionId: string, update: (items: ComboProduct[]) => ComboProduct[]) =>
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((section) =>
        section.id === sectionId ? { ...section, items: update(section.items) } : section,
      ),
    }));

  const openSwap = (sectionId: string, item: ComboProduct) => {
    setSwapTarget({ sectionId, item });
    setSwapOpen(true);
  };

  const swapItem = (candidate: ComboCandidate) => {
    if (!swapTarget) return;
    const { sectionId, item } = swapTarget;
    updateItems(sectionId, (items) =>
      items.map((current) =>
        current.id === item.id
          ? { ...toComboProduct(candidate, current.quantity), id: current.id }
          : current,
      ),
    );
    setSwapOpen(false);
  };

  const setRemoved = (sectionId: string, itemId: string, removed: boolean) =>
    updateItems(sectionId, (items) =>
      items.map((item) => (item.id === itemId ? { ...item, removed } : item)),
    );

  const restoreItem = (sectionId: string, item: ComboProduct) => {
    if (activeIds.includes(item.productId)) {
      toast(COMBO_TOAST_COPY.alreadyInCombo);
      return;
    }
    setRemoved(sectionId, item.id, false);
  };

  const openAdd = (sectionId: string) => {
    setAddSectionId(sectionId);
    setAddOpen(true);
  };

  const addItem = (candidate: ComboCandidate) => {
    if (!addSectionId || activeIds.includes(candidate.productId)) return;
    const removedRow = itemsOf(addSectionId).find(
      ({ productId, removed }) => removed && productId === candidate.productId,
    );
    if (removedRow) setRemoved(addSectionId, removedRow.id, false);
    else updateItems(addSectionId, (items) => [...items, toComboProduct(candidate)]);
    toast(COMBO_TOAST_COPY.added(candidate.name), { type: 'positive' });
  };

  return (
    <S.Page>
      <S.Hero>
        <S.HeroImage
          src={combo.image}
          fallbackSrc={pickFallbackImage(draft.sections.flatMap(({ items }) => items))}
        />
        <S.Scrim aria-hidden />
        <TopBar
          transparent
          onImage
          right={
            combo.savedToMyCombos ? (
              <Button variant="secondary" size="S" icon={<CheckIcon />} aria-disabled>
                {COMBO_EDIT_COPY.savedToMyCombos}
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="S"
                disabled={savingMine || locked}
                onClick={onSaveMine}
              >
                {COMBO_EDIT_COPY.saveToMyCombos}
              </Button>
            )
          }
        />
      </S.Hero>

      <S.Sheet>
        <S.Top>
          <TitleField
            title={draft.title}
            status={
              <SaveStatus status={status} savedToMyCombos={combo.savedToMyCombos} onRetry={retry} />
            }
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
        </S.Top>

        {combo.sections.map((section, index) => (
          <Fragment key={section.id}>
            <S.Divider />
            <S.SectionHeader>
              {section.label && <S.SectionLabel>{section.label}</S.SectionLabel>}
              <S.SectionTitle>{section.title}</S.SectionTitle>
            </S.SectionHeader>
            <S.ItemList>
              {itemsOf(section.id).map((item) => (
                <ComboItemRow
                  key={item.id}
                  item={item}
                  disabled={itemsLocked}
                  onSwap={() => openSwap(section.id, item)}
                  onRemove={() => setRemoved(section.id, item.id, true)}
                  onRestore={() => restoreItem(section.id, item)}
                />
              ))}
            </S.ItemList>
            <S.AddRow type="button" disabled={itemsLocked} onClick={() => openAdd(section.id)}>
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
          <Button
            variant="secondary"
            disabled={leaving || empty || composing}
            onClick={() => !isLeaving() && putInCart(undefined, { onError: showError })}
          >
            {COMBO_EDIT_COPY.addToCart}
          </Button>
          <Button
            disabled={leaving || empty || composing}
            onClick={() => !isLeaving() && buyNow(undefined, { onError: showError })}
          >
            {COMBO_EDIT_COPY.buyNow}
          </Button>
        </S.Footer>
      </S.FooterArea>

      <SwapSheet
        key={swapTarget?.item.id}
        comboId={combo.id}
        open={swapOpen}
        item={swapTarget?.item ?? null}
        takenIds={activeIds}
        onOpenChange={setSwapOpen}
        onSwap={swapItem}
      />
      <AddSheet
        key={addSectionId}
        comboId={combo.id}
        sectionId={addSectionId ?? ''}
        open={addOpen}
        title={
          addSection?.addLabel === 'product'
            ? COMBO_EDIT_COPY.addProduct
            : COMBO_EDIT_COPY.addIngredient
        }
        addedIds={activeIds}
        onOpenChange={setAddOpen}
        onAdd={addItem}
      />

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
