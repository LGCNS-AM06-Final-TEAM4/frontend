import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import type { ReactNode } from 'react';
import CheckIcon from '@/assets/icons/check.svg?react';
import * as S from './SelectMenu.styles';

interface SelectMenuProps<T extends string> {
  trigger: ReactNode;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'end';
}

export default function SelectMenu<T extends string>({
  trigger,
  options,
  value,
  onChange,
  onOpenChange,
  align = 'end',
}: SelectMenuProps<T>) {
  return (
    <DropdownMenu.Root modal={false} onOpenChange={onOpenChange}>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <S.Content align={align} sideOffset={8}>
          <DropdownMenu.RadioGroup value={value} onValueChange={(next) => onChange(next as T)}>
            {options.map((option) => (
              <S.Item key={option.value} value={option.value}>
                {option.label}
                <DropdownMenu.ItemIndicator asChild>
                  <S.Check>
                    <CheckIcon />
                  </S.Check>
                </DropdownMenu.ItemIndicator>
              </S.Item>
            ))}
          </DropdownMenu.RadioGroup>
        </S.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
