export const HOME_END_COPY = {
  title: '추천 카드는 여기까지',
  viewed: '오늘 본 카드',
  cartAdded: '장바구니에 담은 상품',
  goHome: '홈으로 이동',
  filled: {
    description: '넘긴 카드로 취향을 더 알게 됐어요\n새 추천이 준비되면 다시 보여드릴게요',
    action: '장바구니 보기',
  },
  empty: {
    description: '마음에 드는 게 없었나요?\nAI에게 말로 찾아달라고 해보세요',
    action: 'AI 장보기',
  },
  unknown: {
    description: '장바구니 상태를 확인하지 못했어요\n잠시 후 다시 확인해 주세요',
    action: '장바구니 상태 다시 확인',
  },
} as const;

export const HOME_LIST_ERROR_COPY = {
  title: '상품 목록을 불러오지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  action: '다시 시도',
  loadMore: '더 불러오지 못했어요. 다시 시도',
} as const;

export const HOME_LIST_EMPTY_COPY = {
  title: '보여드릴 상품이 없어요',
  description: '다른 카테고리를 골라 보세요',
} as const;
