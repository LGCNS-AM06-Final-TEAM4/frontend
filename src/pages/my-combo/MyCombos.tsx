import { useQuery } from '@tanstack/react-query';
import { useRef, type KeyboardEvent } from 'react';
import { generatePath, useNavigate, useSearchParams } from 'react-router';
import EmptyState from '@/components/EmptyState';
import Skeleton from '@/components/Skeleton';
import TopBar from '@/components/TopBar';
import { FROM_MY_COMBOS_STATE, MY_COMBO_COPY } from '@/constants/myCombo';
import { ROUTES } from '@/constants/routes';
import { queryKeys } from '@/lib';
import { getMyCombos } from '@/services/comboDetailService';
import { formatPrice } from '../ai-cart/combo/formatPrice';
import * as S from './MyCombos.styles';

const TABS = [
  { id: 'saved', label: MY_COMBO_COPY.savedTab },
  { id: 'draft', label: MY_COMBO_COPY.draftTab },
] as const;

const SKELETON_COUNT = 6;

export default function MyCombos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const mock = import.meta.env.DEV ? searchParams.get('mock') : null;
  const tab = searchParams.get('tab') === 'draft' ? 'draft' : 'saved';

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [...queryKeys.myCombos.saved(), mock],
    queryFn: () => getMyCombos({ empty: mock === 'empty', fail: mock === 'error' }),
    enabled: tab === 'saved',
  });

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTab = (id: (typeof TABS)[number]['id']) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (id === 'saved') next.delete('tab');
        else next.set('tab', id);
        return next;
      },
      { replace: true },
    );

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = TABS.findIndex(({ id }) => id === tab);
    const last = TABS.length - 1;
    const target = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectTab(TABS[target].id);
    tabRefs.current[target]?.focus();
  };

  const renderSaved = () => {
    if (isPending) {
      return (
        <S.Grid aria-busy>
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <S.SkeletonCard key={index}>
              <S.SkeletonThumbnail>
                <S.ThumbnailSkeleton shape="box" width="100%" height="100%" />
              </S.SkeletonThumbnail>
              <S.SkeletonInfo>
                <Skeleton width="100%" />
                <Skeleton width="4.75rem" height="0.625rem" />
                <Skeleton width="3.3125rem" height="0.625rem" />
              </S.SkeletonInfo>
            </S.SkeletonCard>
          ))}
        </S.Grid>
      );
    }

    if (isError) {
      return (
        <S.Centered>
          <EmptyState
            pose="surprised"
            title={MY_COMBO_COPY.loadError}
            action={{ label: MY_COMBO_COPY.retry, onClick: () => void refetch() }}
          />
        </S.Centered>
      );
    }

    if (data.length === 0) {
      return (
        <S.Centered>
          <EmptyState
            pose="basket"
            title={MY_COMBO_COPY.emptyTitle}
            description={MY_COMBO_COPY.emptyDescription}
            action={{ label: MY_COMBO_COPY.goAiCart, onClick: () => navigate(ROUTES.AI_CART) }}
          />
        </S.Centered>
      );
    }

    return (
      <S.Grid>
        {data.map(({ id, title, image, itemCount, totalPrice }) => (
          <li key={id}>
            <S.Card
              to={generatePath(ROUTES.COMBO_DETAIL, { comboId: id })}
              state={FROM_MY_COMBOS_STATE}
            >
              <S.Thumbnail src={image} alt="" />
              <S.Info>
                <strong>{title}</strong>
                <span>{MY_COMBO_COPY.summary(itemCount, formatPrice(totalPrice))}</span>
              </S.Info>
            </S.Card>
          </li>
        ))}
      </S.Grid>
    );
  };

  return (
    <S.Page>
      <TopBar title={MY_COMBO_COPY.title} background="gray" />
      <S.Content>
        <S.TabList role="tablist" aria-label={MY_COMBO_COPY.tabsLabel} onKeyDown={onTabKeyDown}>
          {TABS.map(({ id, label }, index) => (
            <S.Tab
              key={id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`my-combo-tab-${id}`}
              tabIndex={tab === id ? 0 : -1}
              aria-selected={tab === id}
              aria-controls={tab === id ? `my-combo-panel-${id}` : undefined}
              $active={tab === id}
              onClick={() => selectTab(id)}
            >
              {label}
            </S.Tab>
          ))}
        </S.TabList>

        <S.Panel
          role="tabpanel"
          id={`my-combo-panel-${tab}`}
          aria-labelledby={`my-combo-tab-${tab}`}
        >
          {/* TODO: #79에서 편집 화면(M-04b)과 함께 목록 위 오른쪽 "편집" 줄(높이 22, 위 여백 8) 추가 */}
          {tab === 'saved' ? (
            renderSaved()
          ) : (
            // TODO: #80에서 임시 저장 목록(M-04d) 구현, 지금은 빈 상태(M-04e)만
            <S.Centered>
              <EmptyState
                pose="basket"
                title={MY_COMBO_COPY.draftEmptyTitle}
                description={MY_COMBO_COPY.draftEmptyDescription}
                action={{
                  label: MY_COMBO_COPY.startAiCart,
                  onClick: () => navigate(ROUTES.AI_CART),
                }}
              />
            </S.Centered>
          )}
        </S.Panel>
      </S.Content>
    </S.Page>
  );
}
