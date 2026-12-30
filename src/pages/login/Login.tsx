import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import googleLogo from '@/assets/icons/google-logo.svg';
import yorijoriLogo from '@/assets/images/yorijori-logo.svg';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import { toast } from '@/components/Toast';
import { ROUTES } from '@/constants/routes';
import {
  createGoogleAuthUrl,
  getGoogleRedirectUri,
  isDevMockCode,
  isGoogleOAuthConfigured,
  loginWithGoogleCode,
  resolveDevMockCode,
  resolvePostLoginRoute,
  verifyAndConsumeOAuthState,
} from '@/services/authService';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOnboardingStore } from '@/stores/useOnboardingStore';
import * as S from './Login.styles';

const CANCEL_TOAST_MESSAGE = '구글 로그인을 취소했어요';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const handledCallbackRef = useRef<string | null>(null);
  const retryTimerRef = useRef<number | null>(null);

  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current);
    };
  }, []);

  const { mutate: completeLogin, isPending } = useMutation({
    mutationFn: loginWithGoogleCode,
    onSuccess: (result) => {
      setSession({
        accessToken: result.accessToken,
        userId: result.userId,
        nickname: result.nickname,
        profileImageUrl: result.profileImageUrl,
      });
      // 탈퇴 후 재가입 포함 신규 회원은 남아 있을 수 있는 이전 온보딩 초안을 비운다.
      if (result.isNewUser) useOnboardingStore.getState().reset();
      navigate(resolvePostLoginRoute(result), { replace: true });
    },
    onError: () => {
      clearSession();
      setIsErrorModalOpen(true);
    },
  });

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');
    if (!code && !error) {
      handledCallbackRef.current = null;
      return;
    }
    const callbackKey = searchParams.toString();
    if (handledCallbackRef.current === callbackKey) return;
    handledCallbackRef.current = callbackKey;
    navigate(ROUTES.LOGIN, { replace: true });

    const state = searchParams.get('state');
    if (error) {
      if (!verifyAndConsumeOAuthState(state)) return;
      if (error === 'access_denied') toast(CANCEL_TOAST_MESSAGE);
      else {
        clearSession();
        setIsErrorModalOpen(true);
      }
      return;
    }
    if (!code) return;
    if (!isDevMockCode(code) && !verifyAndConsumeOAuthState(state)) return;
    completeLogin({ authorizationCode: code, redirectUri: getGoogleRedirectUri() });
  }, [clearSession, completeLogin, navigate, searchParams]);

  const handleGoogleLogin = () => {
    if (isPending) return;
    if (isGoogleOAuthConfigured()) {
      window.location.assign(createGoogleAuthUrl());
      return;
    }

    if (import.meta.env.DEV) {
      const mockCode = resolveDevMockCode(searchParams.get('mock'));
      if (!mockCode) {
        toast(CANCEL_TOAST_MESSAGE);
        return;
      }
      completeLogin({ authorizationCode: mockCode, redirectUri: getGoogleRedirectUri() });
      return;
    }

    setIsErrorModalOpen(true);
  };

  return (
    <S.Page>
      <S.Hero>
        <h1>
          <S.BrandLogo src={yorijoriLogo} alt="요리조리" width={150} height={37} />
        </h1>
        <S.Tagline>말 한마디로 끝내는 장보기</S.Tagline>
        <MoleSticker pose="basket" width="13.75rem" />
      </S.Hero>

      <S.ButtonGroup>
        <S.GoogleButton
          type="button"
          onClick={handleGoogleLogin}
          disabled={isPending}
          aria-busy={isPending}
        >
          <S.GoogleIcon src={googleLogo} alt="" aria-hidden width={20} height={20} />
          {isPending ? '로그인 중...' : 'Google 계정으로 로그인'}
        </S.GoogleButton>
      </S.ButtonGroup>

      <Modal
        open={isErrorModalOpen}
        onOpenChange={setIsErrorModalOpen}
        pose="surprised"
        title="로그인에 실패했어요"
        description="잠시 후 다시 시도해 주세요"
        cancelLabel="닫기"
        confirmLabel="다시 시도"
        onConfirm={() => {
          setIsErrorModalOpen(false);
          if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current);
          // Modal 닫힘 시 useBackToClose의 history.back()과 로그인 이동이 겹치지 않게 한 틱 뒤에 재시도
          retryTimerRef.current = window.setTimeout(() => {
            retryTimerRef.current = null;
            handleGoogleLogin();
          }, 50);
        }}
      />
    </S.Page>
  );
}
