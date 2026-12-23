import MoleSticker from '@/components/MoleSticker';
import * as S from './PageLoading.styles';

interface PageLoadingProps {
  title?: string;
  description?: string;
}

export default function PageLoading({
  title = '불러오고 있어요',
  description = '잠시만 기다려 주세요',
}: PageLoadingProps) {
  return (
    <S.Wrapper role="status" aria-live="polite" aria-busy="true">
      <S.Content>
        <S.Halo>
          <MoleSticker pose="basket" width="8.25rem" />
        </S.Halo>
        <S.Title>{title}</S.Title>
        <S.Description>{description}</S.Description>
        <S.Dots aria-hidden="true">
          <S.Dot $delay="0ms" />
          <S.Dot $delay="160ms" />
          <S.Dot $delay="320ms" />
        </S.Dots>
      </S.Content>
    </S.Wrapper>
  );
}
