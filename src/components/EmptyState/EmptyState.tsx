import Button from '@/components/Button';
import MoleSticker, { type MolePose } from '@/components/MoleSticker';
import * as S from './EmptyState.styles';

interface EmptyStateProps {
  title: string;
  description?: string;
  size?: 'page' | 'inline';
  pose?: MolePose | null;
  action?: { label: string; onClick: () => void };
}

export default function EmptyState({
  title,
  description,
  size = 'page',
  pose = 'sleep',
  action,
}: EmptyStateProps) {
  const isPage = size === 'page';

  return (
    <S.Wrapper $size={size}>
      {pose && (
        <S.Illustration $size={size}>
          <MoleSticker pose={pose} width={isPage ? '7rem' : '4rem'} />
        </S.Illustration>
      )}
      <S.Title $size={size}>{title}</S.Title>
      {description && <S.Description $size={size}>{description}</S.Description>}
      {action && (
        <S.ActionBox>
          <Button size="M" onClick={action.onClick}>
            {action.label}
          </Button>
        </S.ActionBox>
      )}
    </S.Wrapper>
  );
}
