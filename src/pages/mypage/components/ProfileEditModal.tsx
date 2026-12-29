import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import EditIcon from '@/assets/icons/edit.svg?react';
import Modal from '@/components/Modal';
import MoleSticker from '@/components/MoleSticker';
import { toast } from '@/components/Toast';
import {
  ALLOWED_PROFILE_IMAGE_TYPES,
  MYPAGE_COPY,
  MYPAGE_ERROR_CODES,
  NICKNAME_CHECK_DEBOUNCE_MS,
  NICKNAME_MAX_LENGTH,
  NICKNAME_PATTERN,
  PROFILE_IMAGE_ACCEPT,
  PROFILE_IMAGE_MAX_BYTES,
} from '@/constants/mypage';
import { ApiError, CLIENT_ERROR_CODE, queryKeys } from '@/lib';
import {
  checkNicknameAvailability,
  type MyProfile,
  updateMyProfile,
  type UpdateMyProfilePayload,
} from '@/services/mypageService';
import { useAuthStore } from '@/stores/useAuthStore';
import * as S from '../MyPage.styles';

const UPDATE_PROFILE_MUTATION_KEY = [...queryKeys.user.all, 'update-profile'] as const;

type Availability = 'idle' | 'checking' | 'available' | 'duplicated' | 'invalid' | 'error';

interface ProfileEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: MyProfile;
}

export default function ProfileEditModal({ open, onOpenChange, profile }: ProfileEditModalProps) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);

  const [nickname, setNickname] = useState(profile.nickname);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<Availability>('idle');

  const mutation = useMutation({
    mutationKey: UPDATE_PROFILE_MUTATION_KEY,
    mutationFn: updateMyProfile,
    onSuccess: (updated) => {
      queryClient.setQueriesData<MyProfile>({ queryKey: queryKeys.user.me() }, (prev) =>
        prev ? { ...updated, provider: prev.provider } : prev,
      );
      useAuthStore.getState().updateProfile({
        nickname: updated.nickname,
        profileImageUrl: updated.profileImageUrl,
      });
    },
  });

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setNickname(profile.nickname);
      setSelectedFile(null);
      setPreviewUrl(null);
      setAvatarFailed(false);
      setImageError(null);
      setSubmitError(null);
      setAvailability('idle');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
    wasOpenRef.current = open;
  }, [open, profile.nickname]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.profileImageUrl]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const normalizedNickname = nickname.normalize('NFC');
  const nicknameChanged = normalizedNickname !== profile.nickname.normalize('NFC');
  const isFormatValid = NICKNAME_PATTERN.test(normalizedNickname);

  useEffect(() => {
    if (!open || !nicknameChanged || !isFormatValid) {
      setAvailability('idle');
      return;
    }
    setAvailability('checking');
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      checkNicknameAvailability(normalizedNickname, controller.signal)
        .then((res) => {
          if (controller.signal.aborted) return;
          setAvailability(
            res.available ? 'available' : res.reason === 'DUPLICATED' ? 'duplicated' : 'invalid',
          );
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          if (err instanceof ApiError && err.code === CLIENT_ERROR_CODE.CANCELED) return;
          setAvailability('error');
        });
    }, NICKNAME_CHECK_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, normalizedNickname, nicknameChanged, isFormatValid]);

  const handleOpenChange = (next: boolean) => {
    if (mutation.isPending) return;
    if (!next) setPreviewUrl(null);
    onOpenChange(next);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ALLOWED_PROFILE_IMAGE_TYPES.some((allowed) => allowed === file.type)) {
      setImageError(MYPAGE_COPY.profileEdit.imageTypeError);
      return;
    }
    if (file.size > PROFILE_IMAGE_MAX_BYTES) {
      setImageError(MYPAGE_COPY.profileEdit.imageTooLargeError);
      return;
    }
    setImageError(null);
    setSelectedFile(file);
    setAvatarFailed(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  let nicknameError = submitError;
  if (!nicknameError && nicknameChanged) {
    if (!isFormatValid || availability === 'invalid') {
      nicknameError = MYPAGE_COPY.profileEdit.invalidFormatError;
    } else if (availability === 'duplicated') {
      nicknameError = MYPAGE_COPY.profileEdit.duplicatedError;
    } else if (availability === 'error') {
      nicknameError = MYPAGE_COPY.profileEdit.checkError;
    }
  }

  const hasChanges = nicknameChanged || selectedFile !== null;
  const nicknameReady = !nicknameChanged || (isFormatValid && availability === 'available');
  const canSubmit = hasChanges && nicknameReady && !nicknameError && !mutation.isPending;

  const handleSave = () => {
    if (!canSubmit) return;
    if (queryClient.isMutating({ mutationKey: UPDATE_PROFILE_MUTATION_KEY }) > 0) return;
    const payload: UpdateMyProfilePayload = {};
    if (nicknameChanged) payload.nickname = normalizedNickname;
    if (selectedFile) payload.profileImage = selectedFile;

    mutation.mutate(payload, {
      onSuccess: () => {
        setPreviewUrl(null);
        onOpenChange(false);
        toast(MYPAGE_COPY.profileEdit.successToast, { type: 'positive' });
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.code === MYPAGE_ERROR_CODES.NICKNAME_DUPLICATED || error.status === 409) {
            setSubmitError(MYPAGE_COPY.profileEdit.duplicatedError);
            return;
          }
          if (error.code === MYPAGE_ERROR_CODES.IMAGE_TOO_LARGE || error.status === 413) {
            setSelectedFile(null);
            setPreviewUrl(null);
            setImageError(MYPAGE_COPY.profileEdit.imageTooLargeError);
            return;
          }
          if (error.code === MYPAGE_ERROR_CODES.IMAGE_TYPE_NOT_ALLOWED) {
            setSelectedFile(null);
            setPreviewUrl(null);
            setImageError(MYPAGE_COPY.profileEdit.imageTypeError);
            return;
          }
          if (error.code === MYPAGE_ERROR_CODES.INVALID_NICKNAME_FORMAT) {
            setSubmitError(MYPAGE_COPY.profileEdit.invalidFormatError);
            return;
          }
        }
        toast(MYPAGE_COPY.toast.retryLater, { type: 'danger' });
      },
    });
  };

  const customAvatarSrc =
    previewUrl ?? (!avatarFailed && profile.profileImageUrl ? profile.profileImageUrl : null);

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      title={MYPAGE_COPY.profileEdit.title}
      confirmLabel={MYPAGE_COPY.profileEdit.confirmLabel}
      pending={mutation.isPending}
      confirmDisabled={!canSubmit}
      showCloseButton
      onConfirm={handleSave}
    >
      <S.ProfileForm
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          handleSave();
        }}
      >
        <S.AvatarEditorRow>
          <S.AvatarButton
            type="button"
            $size="lg"
            aria-label={MYPAGE_COPY.profilePhotoAriaLabel}
            disabled={mutation.isPending}
            onClick={() => fileInputRef.current?.click()}
          >
            <S.AvatarFrame $hasImage={customAvatarSrc !== null}>
              {customAvatarSrc ? (
                <S.AvatarImage
                  src={customAvatarSrc}
                  alt=""
                  onError={() => {
                    if (!previewUrl) setAvatarFailed(true);
                  }}
                />
              ) : (
                <MoleSticker pose="happy" width="72%" />
              )}
            </S.AvatarFrame>
            <S.EditBadge aria-hidden>
              <EditIcon />
            </S.EditBadge>
          </S.AvatarButton>
          <S.HiddenFileInput
            ref={fileInputRef}
            type="file"
            accept={PROFILE_IMAGE_ACCEPT}
            onChange={handleFileChange}
          />
          {imageError && (
            <S.HelperText role="alert" $isError>
              {imageError}
            </S.HelperText>
          )}
        </S.AvatarEditorRow>

        <S.FieldGroup>
          <S.Row $between>
            <S.FieldLabel htmlFor="mypage-nickname-input">
              {MYPAGE_COPY.profileEdit.nicknameLabel}
            </S.FieldLabel>
            <S.CharCount>
              {nickname.length}/{NICKNAME_MAX_LENGTH}
            </S.CharCount>
          </S.Row>
          <S.NicknameInput
            id="mypage-nickname-input"
            type="text"
            value={nickname}
            maxLength={NICKNAME_MAX_LENGTH}
            placeholder={MYPAGE_COPY.profileEdit.nicknamePlaceholder}
            disabled={mutation.isPending}
            $hasError={nicknameError !== null}
            aria-invalid={nicknameError !== null}
            aria-describedby="mypage-nickname-helper"
            onChange={(e) => {
              setNickname(e.target.value);
              setSubmitError(null);
            }}
          />
          <S.HelperText
            id="mypage-nickname-helper"
            role={nicknameError ? 'alert' : undefined}
            $isError={nicknameError !== null}
          >
            {nicknameError ?? MYPAGE_COPY.profileEdit.nicknameHelper}
          </S.HelperText>
        </S.FieldGroup>
      </S.ProfileForm>
    </Modal>
  );
}
