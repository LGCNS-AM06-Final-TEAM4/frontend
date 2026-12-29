import { useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import BackIcon from '@/assets/icons/back.svg?react';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import * as S from './TopBar.styles';

interface TopBarProps {
  title?: string;
  right?: ReactNode;
  onBack?: () => void;
  hideOnScroll?: boolean;
  transparent?: boolean;
  onImage?: boolean;
  background?: 'white' | 'gray';
}

export default function TopBar({
  title,
  right,
  onBack,
  hideOnScroll = true,
  transparent = false,
  onImage = false,
  background = 'white',
}: TopBarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const { style: hideStyle } = useHideOnScroll(headerRef, 'top', pathname, hideOnScroll);

  return (
    <S.Header ref={headerRef} style={hideStyle} $transparent={transparent} $background={background}>
      <S.BackButton
        $onImage={onImage}
        aria-label="뒤로 가기"
        onClick={onBack ?? (() => navigate(-1))}
      >
        <BackIcon />
      </S.BackButton>
      {title && <S.Title $onImage={onImage}>{title}</S.Title>}
      <S.Right>{right}</S.Right>
    </S.Header>
  );
}
