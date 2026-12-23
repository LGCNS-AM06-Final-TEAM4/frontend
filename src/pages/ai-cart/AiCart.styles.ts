import styled from 'styled-components';
import MoleSticker from '@/components/MoleSticker';

const COMBO_GRADIENT_END = 'rgb(17 17 17 / 60%)';

const NAV_BACKDROP = '10rem';

export const Page = styled.main`
  display: flex;
  flex: 1;
  flex-direction: column;
  margin-bottom: -${NAV_BACKDROP};
  padding-bottom: ${NAV_BACKDROP};
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
`;

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
  padding: ${({ theme }) => theme.spacing.s24} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s8};
`;

export const Greeting = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s24};
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const TextGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const MoleBox = styled.div`
  position: relative;
  flex-shrink: 0;
  width: 7rem;
  height: 6rem;
`;

export const Mole = styled(MoleSticker)`
  position: absolute;
  top: -0.4363rem;
  left: -0.1963rem;
`;

export const Hello = styled.p`
  ${({ theme }) => theme.typography.body.l400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Title = styled.h1`
  ${({ theme }) => theme.typography.header.h1};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const CookToggle = styled.div`
  display: flex;
  height: 2.75rem;
  padding: 0.1875rem;
  background-color: ${({ theme }) => theme.colors.grayScale.gy100};
  border-radius: 1.25rem;
`;

// 바깥 패딩 안쪽 영역, 인디케이터 너비를 칸 수로 나눈 비율로 줄 수 있게 함
export const CookTrack = styled.div`
  position: relative;
  display: flex;
  flex: 1;
`;

export const CookIndicator = styled.span<{ $index: number; $count: number }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: ${({ $count }) => 100 / $count}%;
  pointer-events: none;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 1.0625rem;
  transition: transform 0.3s cubic-bezier(0.34, 1.2, 0.64, 1);
  transform: translateX(${({ $index }) => $index * 100}%);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const CookOption = styled.button<{ $selected: boolean }>`
  ${({ theme }) => theme.typography.body.m500};
  position: relative;
  flex: 1;
  padding: 0 ${({ theme }) => theme.spacing.s16};
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.grayScale.white : theme.colors.grayScale.gy600};
  transition: color 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const Guide = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  padding-left: ${({ theme }) => theme.spacing.s4};
  color: ${({ theme }) => theme.colors.grayScale.gy400};
`;

export const ExamplesLabel = styled.h2`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const ExampleList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.s8};
  margin-top: ${({ theme }) => theme.spacing.s8};
`;

export const ExampleBubble = styled.button`
  ${({ theme }) => theme.typography.body.l400};
  width: 100%;
  padding: 0.5625rem ${({ theme }) => theme.spacing.s16};
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  text-align: left;
  background-color: ${({ theme }) => theme.colors.grayScale.gy50};
  border-radius: ${({ theme }) => theme.radius.r12};
`;

// 예시 카드와의 간격은 Content gap(s24)에 s16을 더해 40px
export const Popular = styled.section`
  display: flex;
  flex-direction: column;
  margin-top: ${({ theme }) => theme.spacing.s16};
  gap: ${({ theme }) => theme.spacing.s8};
`;

export const PopularHeading = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const PopularTitle = styled.h2`
  ${({ theme }) => theme.typography.header.h4};
  color: ${({ theme }) => theme.colors.grayScale.black};
`;

export const PopularHint = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  color: ${({ theme }) => theme.colors.grayScale.gy600};
`;

export const Track = styled.ul`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

export const ComboThumb = styled.li`
  position: relative;
  flex-shrink: 0;
  width: 7.5rem;
  height: 8rem;
  overflow: hidden;
  border-radius: 1.25rem;
  scroll-snap-align: start;

  &::after {
    position: absolute;
    inset: 3.5rem 0 0;
    content: '';
    background: linear-gradient(to bottom, transparent, ${COMBO_GRADIENT_END});
  }
`;

export const ComboImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const ComboImagePlaceholder = styled.div`
  width: 100%;
  height: 100%;
  background-color: ${({ theme }) => theme.colors.grayScale.gy200};
`;

export const ComboInfo = styled.div`
  position: absolute;
  right: 0.625rem;
  bottom: 0.75rem;
  left: 0.625rem;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  color: ${({ theme }) => theme.colors.grayScale.white};
`;

export const ComboTitle = styled.p`
  ${({ theme }) => theme.typography.body.m500};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ComboLikes = styled.p`
  ${({ theme }) => theme.typography.body.s400};
  display: flex;
  gap: ${({ theme }) => theme.spacing.s4};
  align-items: center;

  svg {
    width: 0.875rem;
    height: 0.875rem;
  }
`;

export const InputArea = styled.form`
  margin-top: auto;
  padding: ${({ theme }) => theme.spacing.s16} ${({ theme }) => theme.spacing.s24}
    ${({ theme }) => theme.spacing.s24};
`;

export const InputBar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.s8};
  align-items: center;
  height: 3.75rem;
  padding: 0 ${({ theme }) => theme.spacing.s4} 0 ${({ theme }) => theme.spacing.s16};
  background-color: ${({ theme }) => theme.colors.grayScale.white};
  border: 0.0938rem solid ${({ theme }) => theme.colors.primary.pp500};
  border-radius: 2rem;
  box-shadow: ${({ theme }) => theme.dropShadow.dsBrand};
`;

export const Input = styled.input`
  ${({ theme }) => theme.typography.body.xl500};
  flex: 1;
  min-width: 0;
  color: ${({ theme }) => theme.colors.grayScale.gy800};
  caret-color: ${({ theme }) => theme.colors.primary.pp500};
  background: none;
  border: none;
  outline: none;

  &::placeholder {
    color: ${({ theme }) => theme.colors.grayScale.gy400};
  }
`;

export const RoundButton = styled.button`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  background-color: ${({ theme }) => theme.colors.primary.pp500};
  border-radius: ${({ theme }) => theme.radius.r24};
`;
