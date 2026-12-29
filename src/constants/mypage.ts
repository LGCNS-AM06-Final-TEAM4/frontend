export const NICKNAME_MAX_LENGTH = 10;
export const NICKNAME_PATTERN = /^[가-힣a-zA-Z0-9]{2,10}$/;
export const NICKNAME_CHECK_DEBOUNCE_MS = 300;
export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PROFILE_IMAGE_TYPES = ['image/png', 'image/jpeg'] as const;
export const PROFILE_IMAGE_ACCEPT = ALLOWED_PROFILE_IMAGE_TYPES.join(',');
export const MOCK_DUPLICATED_NICKNAME = '요리왕';

export const MYPAGE_ERROR_CODES = {
  NICKNAME_DUPLICATED: 'NICKNAME_DUPLICATED',
  INVALID_NICKNAME_FORMAT: 'INVALID_NICKNAME_FORMAT',
  IMAGE_TOO_LARGE: 'IMAGE_TOO_LARGE',
  IMAGE_TYPE_NOT_ALLOWED: 'IMAGE_TYPE_NOT_ALLOWED',
  WITHDRAWAL_FAILED: 'WITHDRAWAL_FAILED',
} as const;

export const MYPAGE_MOCK_SCENARIO = {
  EMPTY: 'empty',
  WITHDRAW_ERROR: 'withdraw-error',
  ERROR: 'error',
} as const;

export const MYPAGE_COPY = {
  title: '마이페이지',
  logoutButton: '로그아웃',
  withdrawButton: '회원 탈퇴',
  profileEditAriaLabel: '프로필 수정',
  profilePhotoAriaLabel: '프로필 사진 변경',
  loadError: {
    title: '프로필을 불러오지 못했어요',
    description: '잠시 후 다시 시도해 주세요',
    retryLabel: '다시 시도',
  },
  sections: {
    combos: { title: '나만의 조합', empty: '만든 조합을 저장해 보세요' },
    orders: { title: '주문 내역', empty: '아직 주문한 내역이 없어요' },
    wishes: { title: '찜', empty: '아직 찜한 상품이 없어요' },
    taste: { title: '취향 관리', empty: '취향을 설정해 보세요' },
    pantry: { title: '조미료 보관함', empty: '집에 있는 조미료를 담아 두세요' },
  },
  profileEdit: {
    title: '프로필 수정',
    confirmLabel: '저장하기',
    nicknameLabel: '닉네임',
    nicknamePlaceholder: '닉네임을 입력해 주세요',
    nicknameHelper: '한글, 영문, 숫자 2~10자',
    invalidFormatError: '닉네임은 한글·영문·숫자 2~10자로 입력해 주세요',
    duplicatedError: '이미 쓰고 있는 닉네임이에요',
    checkError: '닉네임을 확인하지 못했어요. 다시 입력해 주세요',
    imageTypeError: 'PNG, JPG, JPEG 사진만 올릴 수 있어요',
    imageTooLargeError: '사진은 5MB까지 올릴 수 있어요',
    successToast: '프로필을 수정했어요',
  },
  logout: {
    title: '로그아웃할까요?',
    description: '나만의 조합과 취향은 그대로 남아 있어요',
    cancelLabel: '취소',
    confirmLabel: '로그아웃',
  },
  withdraw: {
    title: '정말 탈퇴하시겠어요?',
    description: '탈퇴하면 아래 정보가 모두 사라지고\n다시 되돌릴 수 없어요',
    rows: {
      combos: '나만의 조합',
      wishes: '찜한 상품',
      posts: '커뮤니티 게시물',
      taste: '내 취향 정보',
    },
    allLabel: '전체',
    agreeLabel: '안내 내용을 확인했고, 탈퇴에 동의해요',
    cancelLabel: '취소',
    confirmLabel: '탈퇴하기',
  },
  toast: { retryLater: '잠시 후 다시 시도해 주세요' },
} as const;
