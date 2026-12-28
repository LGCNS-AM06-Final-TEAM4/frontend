import * as S from './SoldOutBadge.styles';

export default function SoldOutBadge({ className }: { className?: string }) {
  return <S.Badge className={className}>품절</S.Badge>;
}
