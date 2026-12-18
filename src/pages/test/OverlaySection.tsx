import { useRef, useState } from 'react';
import BottomSheet from '@/components/BottomSheet';
import Button from '@/components/Button';
import Card from '@/components/Card';
import CenterSheet from '@/components/CenterSheet';
import Chip from '@/components/Chip';
import Coachmark, { CoachmarkTour } from '@/components/Coachmark';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import SelectMenu from '@/components/SelectMenu';
import Skeleton from '@/components/Skeleton';
import { toast } from '@/components/Toast';
import * as S from './ComponentTest.styles';

const SORT_OPTIONS = [
  { value: 'popular', label: '인기순' },
  { value: 'low', label: '낮은 가격순' },
  { value: 'high', label: '높은 가격순' },
] as const;

const MOLE_POSES: MolePose[] = [
  'idle',
  'happy',
  'wink',
  'surprised',
  'detective',
  'idea',
  'basket',
  'chef',
  'love',
  'cool',
  'sleep',
  'excited',
];

type Sort = (typeof SORT_OPTIONS)[number]['value'];
type ModalKind = 'two' | 'one' | 'danger' | null;
type CenterKind = 'row' | 'stack' | null;

export default function OverlaySection() {
  const [modal, setModal] = useState<ModalKind>(null);
  const [center, setCenter] = useState<CenterKind>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [sort, setSort] = useState<Sort>('popular');
  const sortRef = useRef<HTMLButtonElement>(null);
  const toastRef = useRef<HTMLButtonElement>(null);

  const sortLabel = SORT_OPTIONS.find((option) => option.value === sort)?.label;

  return (
    <>
      <S.Section>
        <S.SectionTitle>Modal</S.SectionTitle>
        <S.Row>
          <Button size="M" variant="tertiary" onClick={() => setModal('two')}>
            버튼 2개
          </Button>
          <Button size="M" variant="tertiary" onClick={() => setModal('one')}>
            버튼 1개
          </Button>
          <Button size="M" variant="tertiary" onClick={() => setModal('danger')}>
            위험 동작
          </Button>
        </S.Row>

        <S.SectionTitle>CenterSheet</S.SectionTitle>
        <S.Row>
          <Button size="M" variant="tertiary" onClick={() => setCenter('row')}>
            버튼 가로
          </Button>
          <Button size="M" variant="tertiary" onClick={() => setCenter('stack')}>
            버튼 세로 + 단계
          </Button>
        </S.Row>

        <S.SectionTitle>BottomSheet · 아래로 끌어서 닫기</S.SectionTitle>
        <Button size="M" variant="tertiary" onClick={() => setSheetOpen(true)}>
          바텀 시트 열기
        </Button>

        <S.SectionTitle>
          뒤로가기 · 열린 상태에서 브라우저 뒤로가기를 누르면 먼저 닫힘
        </S.SectionTitle>
      </S.Section>

      <S.Section>
        <S.SectionTitle>Toast · 하단 탭 위에 뜸</S.SectionTitle>
        <S.Row>
          <Button
            ref={toastRef}
            size="M"
            variant="tertiary"
            onClick={() =>
              toast('상품을 뺐어요', {
                action: { label: '되돌리기', onClick: () => toast('되돌렸어요') },
              })
            }
          >
            기본 + 액션
          </Button>
          <Button
            size="M"
            variant="tertiary"
            onClick={() => toast('어떤 상황인지 조금 더 알려 주세요', { type: 'danger' })}
          >
            주의
          </Button>
          <Button
            size="M"
            variant="tertiary"
            onClick={() =>
              toast('내 조합에 저장했어요', {
                type: 'positive',
                action: { label: '보기', onClick: () => {} },
              })
            }
          >
            완료
          </Button>
        </S.Row>
      </S.Section>

      <S.Section>
        <S.SectionTitle>SelectMenu</S.SectionTitle>
        <S.Row>
          <SelectMenu
            trigger={
              <Chip ref={sortRef} state="default">
                {sortLabel}
              </Chip>
            }
            options={SORT_OPTIONS}
            value={sort}
            onChange={setSort}
            align="start"
          />
        </S.Row>
      </S.Section>

      <S.Section>
        <S.SectionTitle>MoleSticker · 12종</S.SectionTitle>
        <S.Row>
          {MOLE_POSES.map((pose) => (
            <S.Column key={pose}>
              <MoleSticker pose={pose} width="4.5rem" />
              <span>{pose}</span>
            </S.Column>
          ))}
        </S.Row>
      </S.Section>

      <S.Section>
        <S.SectionTitle>EmptyState · Page</S.SectionTitle>
        <EmptyState
          title="아직 찜한 상품이 없어요"
          description="마음에 드는 상품을 찜하면 여기에 모여요"
          action={{ label: '상품 보러 가기', onClick: () => {} }}
        />
        <S.SectionTitle>EmptyState · Inline</S.SectionTitle>
        <Card>
          <EmptyState
            size="inline"
            title="아직 리뷰가 없어요"
            description="첫 리뷰를 남겨 주세요"
          />
        </Card>
      </S.Section>

      <S.Section>
        <S.SectionTitle>Skeleton · 1.2초 주기 반짝임</S.SectionTitle>
        <S.Row>
          <Skeleton shape="circle" />
          <Skeleton />
          <Skeleton shape="box" width="6rem" height="4rem" />
        </S.Row>
        <Card>
          <S.Row>
            <Skeleton shape="box" width="4.5rem" height="4.5rem" />
            <S.Column>
              <Skeleton width="8rem" />
              <Skeleton width="5rem" />
            </S.Column>
          </S.Row>
        </Card>
      </S.Section>

      <S.Section>
        <S.SectionTitle>Coachmark · 흰 말풍선</S.SectionTitle>
        <S.BubbleBox>
          <Coachmark
            title="내 취향 탭"
            body={'탭을 눌러 언제든 바꿀 수 있어요\n온보딩 답변을 바탕으로 골라드려요'}
            step="1/2"
            onNext={() => toast('다음 단계')}
            onSkip={() => toast('건너뛰기')}
          />
        </S.BubbleBox>
        <S.SectionTitle>CoachmarkTour · 어두운 오버레이</S.SectionTitle>
        <Button size="M" variant="tertiary" onClick={() => setTourOpen(true)}>
          코치마크 시작
        </Button>
      </S.Section>

      <Modal
        open={modal !== null}
        onOpenChange={(open) => !open && setModal(null)}
        title={modal === 'danger' ? '조합을 삭제할까요?' : '로그아웃할까요?'}
        description={
          modal === 'danger'
            ? '삭제한 조합은 되돌릴 수 없어요'
            : '저장한 조합과 취향은 그대로 남아 있어요'
        }
        confirmLabel={modal === 'one' ? '확인했어요' : modal === 'danger' ? '삭제' : '확인'}
        cancelLabel={modal === 'one' ? undefined : '취소'}
        danger={modal === 'danger'}
        onConfirm={() => setModal(null)}
      />

      <CenterSheet
        open={center !== null}
        onOpenChange={(open) => !open && setCenter(null)}
        title="몇 명이 먹나요?"
        description="말씀 안 하셔서 우리 집 기준으로 채웠어요"
        pages={center === 'stack' ? { current: 1, total: 2 } : undefined}
        actionLayout={center === 'stack' ? 'stack' : 'row'}
        primaryAction={{ label: '다음', onClick: () => setCenter(null) }}
        secondaryAction={
          center === 'stack'
            ? { label: '닫기', onClick: () => setCenter(null) }
            : { label: '다시 말하기', onClick: () => setCenter(null) }
        }
      >
        <S.SlotPlaceholder>내용 영역</S.SlotPlaceholder>
      </CenterSheet>

      <BottomSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="싫어요 이유"
        description="고른 내용은 다음 추천에 반영돼요"
        action={{ label: '반영하기', onClick: () => setSheetOpen(false) }}
      >
        <S.Row>
          {['비싸요', '양이 많아요', '취향이 아니에요', '못 먹는 재료'].map((reason) => (
            <Chip key={reason}>{reason}</Chip>
          ))}
        </S.Row>
      </BottomSheet>

      <CoachmarkTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
        steps={[
          {
            target: sortRef,
            lead: '원하는 순서로',
            keyword: '정렬',
            placement: 'below',
            align: 'start',
          },
          { target: toastRef, lead: '잘못 넘겼다면', keyword: '되돌리기', placement: 'above' },
        ]}
      />
    </>
  );
}
