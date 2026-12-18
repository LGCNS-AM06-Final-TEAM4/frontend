import { useState } from 'react';
import CloseIcon from '@/assets/icons/close.svg?react';
import MoreIcon from '@/assets/icons/more.svg?react';
import PlusIcon from '@/assets/icons/plus.svg?react';
import Button, { type ButtonVariant } from '@/components/Button';
import Card from '@/components/Card';
import Chip, { type ChipState } from '@/components/Chip';
import CountBadge from '@/components/CountBadge';
import TextButton from '@/components/TextButton';
import TopBar from '@/components/TopBar';
import { useCartStore } from '@/stores/useCartStore';
import * as S from './ComponentTest.styles';
import OverlaySection from './OverlaySection';

const BUTTON_VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'dark', 'danger'];
const CHIP_STATES: ChipState[] = ['default', 'selected', 'soft', 'locked', 'danger', 'assumed'];

export default function ComponentTest() {
  const cartCount = useCartStore((state) => state.count);
  const setCartCount = useCartStore((state) => state.setCount);
  const [selectedChips, setSelectedChips] = useState<string[]>(['한식']);

  const toggleChip = (label: string) =>
    setSelectedChips((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );

  return (
    <>
      <TopBar title="컴포넌트 확인" right={<MoreIcon />} />

      <S.Section>
        <S.SectionTitle>Button · L</S.SectionTitle>
        <S.Row>
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size="L">
              {variant}
            </Button>
          ))}
        </S.Row>
        <S.SectionTitle>Button · M</S.SectionTitle>
        <S.Row>
          {BUTTON_VARIANTS.map((variant) => (
            <Button key={variant} variant={variant} size="M">
              {variant}
            </Button>
          ))}
        </S.Row>
        <S.SectionTitle>Button · 아이콘, 비활성, 가로 채움</S.SectionTitle>
        <S.Row>
          <Button icon={<PlusIcon />}>담기</Button>
          <Button variant="secondary" icon={<PlusIcon />}>
            담기
          </Button>
          <Button disabled>비활성</Button>
        </S.Row>
        <Button fullWidth>가로 채움</Button>
      </S.Section>

      <S.Section>
        <S.SectionTitle>TextButton</S.SectionTitle>
        <S.Row>
          <TextButton>건너뛰기 (onLight)</TextButton>
          <S.DarkBox>
            <TextButton tone="onDark">건너뛰기 (onDark)</TextButton>
          </S.DarkBox>
        </S.Row>
      </S.Section>

      <S.Section>
        <S.SectionTitle>Chip · M</S.SectionTitle>
        <S.Row>
          {CHIP_STATES.map((state) => (
            <Chip key={state} state={state}>
              {state}
            </Chip>
          ))}
        </S.Row>
        <S.SectionTitle>Chip · S</S.SectionTitle>
        <S.Row>
          {CHIP_STATES.map((state) => (
            <Chip key={state} state={state} size="S">
              {state}
            </Chip>
          ))}
        </S.Row>
        <S.SectionTitle>Chip · 선택 토글, 삭제 아이콘</S.SectionTitle>
        <S.Row>
          {['한식', '양식', '중식', '일식'].map((label) => (
            <Chip
              key={label}
              state={selectedChips.includes(label) ? 'selected' : 'default'}
              onClick={() => toggleChip(label)}
            >
              {label}
            </Chip>
          ))}
          <Chip trailingIcon={<CloseIcon />}>땅콩 제외</Chip>
        </S.Row>
      </S.Section>

      <S.Section>
        <S.SectionTitle>Card</S.SectionTitle>
        <Card>기본 (모서리 24, 패딩 16)</Card>
        <Card $radius={20}>모서리 20</Card>
        <Card $flush>
          <S.ImagePlaceholder />
          <S.CardBody>$flush (이미지가 꽉 차는 카드)</S.CardBody>
        </Card>
      </S.Section>

      <S.Section>
        <S.SectionTitle>CountBadge · 하단 탭 장바구니 배지</S.SectionTitle>
        <S.Row>
          <CountBadge count={3} />
          <CountBadge count={42} />
          <CountBadge count={120} />
          <span>0이면 숨김 →</span>
          <CountBadge count={0} />
        </S.Row>
        <S.Row>
          <Button
            size="M"
            variant="tertiary"
            onClick={() => setCartCount(Math.max(cartCount - 1, 0))}
          >
            −
          </Button>
          <span>장바구니 {cartCount}</span>
          <Button size="M" variant="tertiary" onClick={() => setCartCount(cartCount + 1)}>
            +
          </Button>
        </S.Row>
      </S.Section>

      <OverlaySection />

      <S.Section>
        <S.SectionTitle>스크롤 · 아래로 내리면 하단 탭 숨김, 올리면 다시 보임</S.SectionTitle>
        {Array.from({ length: 8 }, (_, i) => (
          <Card key={i}>스크롤 확인용 {i + 1}</Card>
        ))}
      </S.Section>
    </>
  );
}
