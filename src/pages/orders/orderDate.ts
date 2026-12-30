const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const formatOrderDate = (orderedAt: string) => {
  const parts = KST_DATE.formatToParts(new Date(orderedAt));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}. ${part('month')}. ${part('day')}`;
};
