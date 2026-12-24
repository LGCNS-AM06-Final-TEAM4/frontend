import { useState } from 'react';
import ArrowLeftIcon from '@/assets/icons/arrow-left.svg?react';
import ArrowRightIcon from '@/assets/icons/arrow-right.svg?react';
import { WEEKDAYS } from '@/constants/aiCartConditions';
import * as S from './Calendar.styles';
import { parseDate, toDateValue } from './conditionLabel';

interface CalendarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function Calendar({ value, onChange }: CalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = parseDate(value);
  const [month, setMonth] = useState(
    () => new Date(selected.getFullYear(), selected.getMonth(), 1),
  );

  const isCurrentMonth =
    month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leading = month.getDay();
  const moveMonth = (offset: number) =>
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));

  return (
    <S.Calendar>
      <S.Month>
        <S.MonthLabel aria-live="polite">
          {month.getFullYear()}년 {month.getMonth() + 1}월
        </S.MonthLabel>
        <S.MonthButton
          type="button"
          aria-label="이전 달"
          disabled={isCurrentMonth}
          onClick={() => moveMonth(-1)}
        >
          <ArrowLeftIcon />
        </S.MonthButton>
        <S.MonthButton type="button" aria-label="다음 달" onClick={() => moveMonth(1)}>
          <ArrowRightIcon />
        </S.MonthButton>
      </S.Month>
      <S.Grid role="grid">
        {WEEKDAYS.map((weekday) => (
          <S.Weekday key={weekday}>{weekday}</S.Weekday>
        ))}
        {Array.from({ length: leading }, (_, index) => (
          <S.Cell key={`empty-${index}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
          const dateValue = toDateValue(date);
          return (
            <S.Cell key={dateValue}>
              <S.Day
                type="button"
                aria-pressed={dateValue === value}
                aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일`}
                disabled={date < today}
                $selected={dateValue === value}
                $today={date.getTime() === today.getTime()}
                onClick={() => onChange(dateValue)}
              >
                {index + 1}
              </S.Day>
            </S.Cell>
          );
        })}
      </S.Grid>
    </S.Calendar>
  );
}
