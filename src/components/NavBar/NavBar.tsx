import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import CartFillIcon from '@/assets/icons/cart-fill.svg?react';
import CartIcon from '@/assets/icons/cart.svg?react';
import CommunityFillIcon from '@/assets/icons/community-fill.svg?react';
import CommunityIcon from '@/assets/icons/community.svg?react';
import ShopFillIcon from '@/assets/icons/shop-fill.svg?react';
import ShopIcon from '@/assets/icons/shop.svg?react';
import SparkleFillIcon from '@/assets/icons/sparkle-fill.svg?react';
import SparkleIcon from '@/assets/icons/sparkle.svg?react';
import UserFillIcon from '@/assets/icons/user-fill.svg?react';
import UserIcon from '@/assets/icons/user.svg?react';
import { ROUTES } from '@/constants/routes';
import { useHideOnScroll } from '@/hooks/useHideOnScroll';
import { useCartStore } from '@/stores/useCartStore';
import { useNavBarStore } from '@/stores/useNavBarStore';
import { useToastStore } from '@/stores/useToastStore';
import * as S from './NavBar.styles';

const TABS = [
  { label: '쇼핑', to: ROUTES.HOME, Icon: ShopIcon, ActiveIcon: ShopFillIcon },
  { label: '커뮤니티', to: ROUTES.COMMUNITY, Icon: CommunityIcon, ActiveIcon: CommunityFillIcon },
  { label: 'AI 장보기', to: ROUTES.AI_CART, Icon: SparkleIcon, ActiveIcon: SparkleFillIcon },
  { label: '장바구니', to: ROUTES.CART, Icon: CartIcon, ActiveIcon: CartFillIcon },
  { label: '마이', to: ROUTES.MYPAGE, Icon: UserIcon, ActiveIcon: UserFillIcon },
] as const;

export default function NavBar() {
  const cartCount = useCartStore((state) => state.count);
  const { pathname } = useLocation();
  const activeIndex = TABS.findIndex(({ to }) => pathname === to || pathname.startsWith(`${to}/`));
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { style: hideStyle, hidden } = useHideOnScroll(wrapperRef, 'bottom', pathname);
  const setNavHidden = useNavBarStore((state) => state.setHidden);
  const setToastInset = useToastStore((state) => state.setBottomInset);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new ResizeObserver(() => setToastInset(wrapper.offsetHeight));
    observer.observe(wrapper);
    return () => {
      observer.disconnect();
      setToastInset(0);
    };
  }, [setToastInset]);

  useEffect(() => {
    setNavHidden(hidden);
  }, [hidden, setNavHidden]);

  useEffect(() => () => setNavHidden(false), [setNavHidden]);

  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <S.Wrapper ref={wrapperRef} style={hideStyle}>
      <S.Pill aria-label="하단 메뉴">
        <S.Indicator $index={activeIndex} $count={TABS.length} aria-hidden>
          <S.Blob key={activeIndex} $stretch={mounted.current} />
        </S.Indicator>
        {TABS.map(({ label, to, Icon, ActiveIcon }, index) => (
          <S.Tab key={to} to={to} aria-label={label}>
            <S.IconBox>
              {index === activeIndex ? <ActiveIcon /> : <Icon />}
              {to === ROUTES.CART && <S.Badge count={cartCount} />}
            </S.IconBox>
            {label}
          </S.Tab>
        ))}
      </S.Pill>
    </S.Wrapper>
  );
}
