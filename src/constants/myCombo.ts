export const MY_COMBO_COPY = {
  title: '나만의 조합',
  tabsLabel: '나만의 조합 구분',
  savedTab: '저장한 조합',
  draftTab: '임시 저장',
  summary: (count: number, price: string) => `${count}개  ${price}`,
  emptyTitle: '저장한 조합이 없어요',
  emptyDescription: '만든 조합을 저장해 보세요',
  goAiCart: 'AI 장보기로 가기',
  draftEmptyTitle: '임시 저장한 조합이 없어요',
  draftEmptyDescription: 'AI와 함께 조합을 만들어 보세요',
  startAiCart: 'AI 장보기 시작',
  edit: '편집',
  done: '완료',
  selectAll: '전체 선택',
  selectedCount: (selected: number, total: number) => `${selected}/${total}`,
  select: (title: string) => `${title} 선택`,
  delete: '삭제',
  deleteTitle: (count: number) => `조합 ${count}개를 삭제할까요?`,
  expiresIn: (days: number) => `${days}일 후 사라져요`,
  lastDay: 'D-1',
  draftNotice: (days: number) => `저장하지 않은 조합은 ${days}일 뒤 사라져요`,
  editedMinutesAgo: (minutes: number) => `${minutes}분 전 수정`,
  editedHoursAgo: (hours: number) => `${hours}시간 전 수정`,
  editedYesterday: '어제 수정',
  editedDaysAgo: (days: number) => `${days}일 전 수정`,
  draftLoadError: '임시 저장한 조합을 불러오지 못했어요',
  loadError: '나만의 조합을 불러오지 못했어요',
  retry: '다시 시도',
} as const;

export const FROM_MY_COMBOS_STATE = { fromMyCombos: true } as const;

export const MY_COMBO_DRAFT_POLICY = { keepDays: 7, maxCount: 10 } as const;
