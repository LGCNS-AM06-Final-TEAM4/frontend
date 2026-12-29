import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router';
import EditIcon from '@/assets/icons/edit.svg?react';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import Skeleton from '@/components/Skeleton';
import TextButton from '@/components/TextButton';
import { toast } from '@/components/Toast';
import { MYPAGE_COPY, MYPAGE_MOCK_SCENARIO } from '@/constants/mypage';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib';
import {
  formatOrderSummary,
  formatPantrySummary,
  formatTasteSummary,
  getMyCombosPreview,
  getMyPantryPreview,
  getMyProfile,
  getMyTastePreview,
  getMyWishesPreview,
  getRecentOrderPreview,
  isMyPageMock,
  logout,
} from '@/services/mypageService';
import { useAuthStore } from '@/stores/useAuthStore';
import ProfileEditModal from './components/ProfileEditModal';
import WithdrawModal from './components/WithdrawModal';
import * as S from './MyPage.styles';

type ActiveModal = 'profile' | 'logout' | 'withdraw' | null;

export default function MyPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [isSessionEnded, setIsSessionEnded] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, true>>({});
  const sessionEndedRef = useRef(false);
  const mountedRef = useRef(true);

  const mockScenario = import.meta.env.DEV && isMyPageMock() ? searchParams.get('mock') : null;
  const isErrorMock = mockScenario === MYPAGE_MOCK_SCENARIO.ERROR;

  const profileQuery = useQuery({
    queryKey: mockScenario
      ? ([...queryKeys.user.me(), mockScenario] as const)
      : queryKeys.user.me(),
    queryFn: getMyProfile,
    enabled: !isSessionEnded,
    retry: isErrorMock ? false : undefined,
  });

  const profile = profileQuery.data;
  const enabled = !isSessionEnded && !!profile;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile?.profileImageUrl]);

  const combosQuery = useQuery({
    queryKey: queryKeys.user.summary('combos', mockScenario),
    queryFn: getMyCombosPreview,
    enabled,
    refetchOnMount: 'always',
  });
  const ordersQuery = useQuery({
    queryKey: queryKeys.user.summary('orders', mockScenario),
    queryFn: getRecentOrderPreview,
    enabled,
    refetchOnMount: 'always',
  });
  const wishesQuery = useQuery({
    queryKey: queryKeys.user.summary('wishes', mockScenario),
    queryFn: getMyWishesPreview,
    enabled,
    refetchOnMount: 'always',
  });
  const tasteQuery = useQuery({
    queryKey: queryKeys.user.summary('taste', mockScenario),
    queryFn: getMyTastePreview,
    enabled,
    refetchOnMount: 'always',
  });
  const pantryQuery = useQuery({
    queryKey: queryKeys.user.summary('pantry', mockScenario),
    queryFn: getMyPantryPreview,
    enabled,
    refetchOnMount: 'always',
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      if (!mountedRef.current) {
        useAuthStore.getState().clearSession();
        queryClient.clear();
      }
    },
  });

  useEffect(
    () => () => {
      if (!sessionEndedRef.current) return;
      sessionEndedRef.current = false;
      useAuthStore.getState().clearSession();
      queryClient.clear();
    },
    [queryClient],
  );

  const finishSession = () => {
    // useBackToClose가 __overlay 히스토리를 정리한 뒤 onAfterClose에서 /login으로 교체 이동
    sessionEndedRef.current = true;
    setIsSessionEnded(true);
    setActiveModal(null);
  };

  const handleSessionModalAfterClose = () => {
    if (!sessionEndedRef.current) return;
    sessionEndedRef.current = false;
    useAuthStore.getState().clearSession();
    queryClient.clear();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleLogout = () => {
    if (logoutMutation.isPending) return;
    logoutMutation.mutate(undefined, {
      onSuccess: finishSession,
      onError: () => {
        toast(MYPAGE_COPY.toast.retryLater, { type: 'danger' });
      },
    });
  };

  const markBroken = (key: string) =>
    setBrokenImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));

  if (profileQuery.isPending) {
    return (
      <S.Page>
        <S.Header>
          <S.Title>{MYPAGE_COPY.title}</S.Title>
        </S.Header>
        <S.SkeletonGroup aria-busy="true">
          <S.Row $gap="s16">
            <Skeleton shape="circle" width="4rem" height="4rem" />
            <Skeleton width="8rem" height="1.5rem" />
          </S.Row>
          <Skeleton shape="box" width="100%" height="9.5rem" />
          <S.TwoColumn>
            <Skeleton shape="box" width="100%" height="6.5rem" />
            <Skeleton shape="box" width="100%" height="6.5rem" />
          </S.TwoColumn>
          <Skeleton shape="box" width="100%" height="5.25rem" />
          <Skeleton shape="box" width="100%" height="5.25rem" />
        </S.SkeletonGroup>
      </S.Page>
    );
  }

  if (!profile) {
    return (
      <S.Page>
        <S.Header>
          <S.Title>{MYPAGE_COPY.title}</S.Title>
        </S.Header>
        <EmptyState
          title={MYPAGE_COPY.loadError.title}
          description={MYPAGE_COPY.loadError.description}
          action={{
            label: MYPAGE_COPY.loadError.retryLabel,
            onClick: () => void profileQuery.refetch(),
          }}
        />
      </S.Page>
    );
  }

  const customAvatarSrc = !avatarFailed && profile.profileImageUrl ? profile.profileImageUrl : null;
  const combos = combosQuery.data;
  const wishes = wishesQuery.data;
  const orderSummary = ordersQuery.data
    ? formatOrderSummary(ordersQuery.data.orderedAt, ordersQuery.data.paidAmount)
    : null;
  const orderParts = orderSummary ? orderSummary.split(' / ') : null;
  const orderDate = orderParts && orderParts.length === 2 ? orderParts[0] : null;
  const orderAmount = orderParts ? (orderParts[1] ?? orderParts[0]) : null;
  const tasteSummary = tasteQuery.data ? formatTasteSummary(tasteQuery.data) : null;
  const pantrySummary = pantryQuery.data ? formatPantrySummary(pantryQuery.data) : null;

  return (
    <S.Page>
      <S.Header>
        <S.Title>{MYPAGE_COPY.title}</S.Title>
      </S.Header>

      <S.ProfileSection>
        <S.ProfileTrigger
          type="button"
          aria-label={`${profile.nickname}, ${MYPAGE_COPY.profileEditAriaLabel}`}
          onClick={() => setActiveModal('profile')}
        >
          <S.AvatarBox $size="md">
            <S.AvatarFrame $hasImage={customAvatarSrc !== null}>
              {customAvatarSrc ? (
                <S.AvatarImage src={customAvatarSrc} alt="" onError={() => setAvatarFailed(true)} />
              ) : (
                <MoleSticker pose="happy" width="72%" />
              )}
            </S.AvatarFrame>
            <S.EditBadge aria-hidden>
              <EditIcon />
            </S.EditBadge>
          </S.AvatarBox>
          <S.Nickname>{profile.nickname}</S.Nickname>
        </S.ProfileTrigger>
        <S.LogoutButton type="button" onClick={() => setActiveModal('logout')}>
          {MYPAGE_COPY.logoutButton}
        </S.LogoutButton>
      </S.ProfileSection>

      <S.CardStack>
        <S.CardButton type="button" onClick={() => navigate(ROUTES.MY_PICKLIST)}>
          <S.CardHeader>
            <S.CardTitle>{MYPAGE_COPY.sections.combos.title}</S.CardTitle>
            {combos && combos.totalCount > 0 && <S.CardCount>{combos.totalCount}</S.CardCount>}
            <S.Chevron aria-hidden />
          </S.CardHeader>
          {combosQuery.isPending ? (
            <Skeleton width="100%" height="4.5rem" shape="box" />
          ) : combos && combos.items.length > 0 ? (
            <S.ThumbGrid>
              {combos.items.map((item) => (
                <S.ComboItem key={item.id}>
                  <S.ThumbBox>
                    {item.imageUrl && !brokenImages[`c:${item.id}`] && (
                      <img src={item.imageUrl} alt="" onError={() => markBroken(`c:${item.id}`)} />
                    )}
                  </S.ThumbBox>
                  <S.ComboTitle>{item.title}</S.ComboTitle>
                </S.ComboItem>
              ))}
            </S.ThumbGrid>
          ) : (
            <S.SummaryText $empty>{MYPAGE_COPY.sections.combos.empty}</S.SummaryText>
          )}
        </S.CardButton>

        <S.TwoColumn>
          <S.CardButton type="button" onClick={() => navigate(ROUTES.MY_ORDERS)}>
            <S.CardHeader>
              <S.CardTitle>{MYPAGE_COPY.sections.orders.title}</S.CardTitle>
              <S.Chevron aria-hidden />
            </S.CardHeader>
            {ordersQuery.isPending ? (
              <Skeleton width="75%" height="1.25rem" />
            ) : orderAmount ? (
              <S.OrderSummary>
                {orderDate && <S.OrderDate>{orderDate}</S.OrderDate>}
                <S.OrderAmount>{orderAmount}</S.OrderAmount>
              </S.OrderSummary>
            ) : (
              <S.SummaryText $empty>{MYPAGE_COPY.sections.orders.empty}</S.SummaryText>
            )}
          </S.CardButton>

          <S.CardButton type="button" onClick={() => navigate(ROUTES.MY_WISHLIST)}>
            <S.CardHeader>
              <S.CardTitle>{MYPAGE_COPY.sections.wishes.title}</S.CardTitle>
              {wishes && wishes.allCount > 0 && <S.CardCount>{wishes.allCount}</S.CardCount>}
              <S.Chevron aria-hidden />
            </S.CardHeader>
            {wishesQuery.isPending ? (
              <Skeleton width="100%" height="2.75rem" shape="box" />
            ) : wishes && wishes.items.length > 0 ? (
              <S.ThumbGrid $compact>
                {wishes.items.map((item) => (
                  <S.ThumbBox key={item.productId} $compact>
                    {item.imageUrl && !brokenImages[`w:${item.productId}`] && (
                      <img
                        src={item.imageUrl}
                        alt=""
                        onError={() => markBroken(`w:${item.productId}`)}
                      />
                    )}
                  </S.ThumbBox>
                ))}
              </S.ThumbGrid>
            ) : (
              <S.SummaryText $empty>{MYPAGE_COPY.sections.wishes.empty}</S.SummaryText>
            )}
          </S.CardButton>
        </S.TwoColumn>

        <S.CardButton type="button" onClick={() => navigate(ROUTES.MY_TASTE)}>
          <S.CardHeader>
            <S.CardTitle>{MYPAGE_COPY.sections.taste.title}</S.CardTitle>
            <S.Chevron aria-hidden />
          </S.CardHeader>
          {tasteQuery.isPending ? (
            <Skeleton width="65%" height="1.25rem" />
          ) : (
            <S.SummaryText $empty={!tasteSummary}>
              {tasteSummary ?? MYPAGE_COPY.sections.taste.empty}
            </S.SummaryText>
          )}
        </S.CardButton>

        <S.CardButton type="button" onClick={() => navigate(ROUTES.MY_PANTRY)}>
          <S.CardHeader>
            <S.CardTitle>{MYPAGE_COPY.sections.pantry.title}</S.CardTitle>
            <S.Chevron aria-hidden />
          </S.CardHeader>
          {pantryQuery.isPending ? (
            <Skeleton width="70%" height="1.25rem" />
          ) : (
            <S.SummaryText $empty={!pantrySummary}>
              {pantrySummary ?? MYPAGE_COPY.sections.pantry.empty}
            </S.SummaryText>
          )}
        </S.CardButton>

        <S.WithdrawArea>
          <TextButton onClick={() => setActiveModal('withdraw')}>
            {MYPAGE_COPY.withdrawButton}
          </TextButton>
        </S.WithdrawArea>
      </S.CardStack>

      <ProfileEditModal
        open={activeModal === 'profile'}
        onOpenChange={(next) => {
          if (!next) setActiveModal(null);
        }}
        profile={profile}
      />
      <Modal
        open={activeModal === 'logout'}
        onOpenChange={(next) => {
          if (!next) setActiveModal(null);
        }}
        title={MYPAGE_COPY.logout.title}
        description={MYPAGE_COPY.logout.description}
        cancelLabel={MYPAGE_COPY.logout.cancelLabel}
        confirmLabel={MYPAGE_COPY.logout.confirmLabel}
        danger={false}
        pending={logoutMutation.isPending}
        onConfirm={handleLogout}
        onAfterClose={handleSessionModalAfterClose}
      />
      <WithdrawModal
        open={activeModal === 'withdraw'}
        onOpenChange={(next) => {
          if (!next) setActiveModal(null);
        }}
        combosCount={combosQuery.isSuccess ? combosQuery.data.totalCount : null}
        wishesCount={wishesQuery.isSuccess ? wishesQuery.data.allCount : null}
        onWithdrawn={finishSession}
        onAfterClose={handleSessionModalAfterClose}
      />
    </S.Page>
  );
}
