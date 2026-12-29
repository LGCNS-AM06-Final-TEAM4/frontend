import { MY_COMBO_COPY } from '@/constants/myCombo';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const kstDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  timeZone: 'Asia/Seoul',
});

const kstDayNumber = (date: Date) => {
  const parts = kstDate.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day')) / DAY_MS;
};

const parse = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatEditedAgo = (updatedAt: string, now: Date) => {
  const date = parse(updatedAt);
  if (!date) return null;
  const days = kstDayNumber(now) - kstDayNumber(date);
  if (days <= 0) {
    const elapsed = Math.max(0, now.getTime() - date.getTime());
    if (elapsed < HOUR_MS) {
      return MY_COMBO_COPY.editedMinutesAgo(Math.max(1, Math.floor(elapsed / MINUTE_MS)));
    }
    return MY_COMBO_COPY.editedHoursAgo(Math.floor(elapsed / HOUR_MS));
  }
  if (days === 1) return MY_COMBO_COPY.editedYesterday;
  return MY_COMBO_COPY.editedDaysAgo(days);
};

export const getDaysLeft = (updatedAt: string, now: Date, keepDays: number) => {
  const date = parse(updatedAt);
  if (!date) return null;
  const remaining = date.getTime() + keepDays * DAY_MS - now.getTime();
  return remaining > 0 ? Math.ceil(remaining / DAY_MS) : 0;
};
