import styled, { css, keyframes } from 'styled-components';
import * as TourS from '@/components/Coachmark/CoachmarkTour.styles';
import CountBadge from '@/components/CountBadge';

const popIn = keyframes`
  from { opacity: 0; transform: scale(0.92) translateY(0.5rem); }
  to { opacity: 1; transform: scale(1) translateY(0); }
`;

export const Page = styled.div`
  ${({ theme: { colors: c, spacing: s, radius: r, typography: t, dropShadow: ds } }) => css`
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    padding-bottom: 7rem;
    margin-bottom: -7rem;

    button {
      touch-action: manipulation;
      user-select: none;
      transition: 150ms ease;
    }

    > header {
      position: relative;
      z-index: 5;
      display: flex;
      flex-direction: column;
      gap: ${s.s24};
      padding: ${s.s16} ${s.s24} 0.75rem;
      white-space: nowrap;

      &[data-list='true'] {
        position: sticky;
        top: 0;
        background: ${c.grayScale.gy50};
        transition: transform 0.3s ease;

        @media (prefers-reduced-motion: reduce) {
          transition: none;
        }
      }

      /* 바깥을 누르면 닫히도록 배경막이 탭바까지 덮음 */
      &[data-open='true'] {
        z-index: 11;
      }

      button {
        position: relative;

        &::before {
          position: absolute;
          inset: -0.25rem;
          content: '';
        }
      }

      .row {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .grp {
        display: flex;
        flex-shrink: 0;
        gap: ${s.s4};
        align-items: center;
      }

      .cat {
        ${t.body.m500};
        display: inline-flex;
        gap: ${s.s4};
        align-items: center;
        max-width: 8rem;
        padding: ${s.s8} ${s.s8} ${s.s8} 0.75rem;
        border-radius: 1.125rem;

        &::before {
          inset: -0.25rem 0;
        }

        span {
          overflow: hidden;
          text-overflow: ellipsis;
        }

        svg {
          flex-shrink: 0;
          margin: 0.1rem;
          color: ${c.grayScale.gy600};
          transition: transform 150ms ease;
        }

        &[aria-expanded='true'] svg {
          transform: rotate(180deg);
        }
      }

      .icon {
        display: grid;
        flex-shrink: 0;
        place-items: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: ${r.full};

        &:disabled {
          color: ${c.grayScale.gy400};
          cursor: not-allowed;
        }
      }

      .toggle {
        display: inline-flex;
        padding: ${s.s4};
        background: ${c.grayScale.gy100};
        border-radius: ${r.full};

        button {
          ${t.body.m500};
          display: grid;
          place-items: center;
          min-width: 4.375rem;
          height: 1.875rem;
          padding: 0 ${s.s16};
          color: ${c.grayScale.gy600};
          border-radius: 0.9375rem;

          &::before {
            inset: -0.4375rem 0;
          }

          &[data-on='true'] {
            ${t.body.m600};
            color: ${c.grayScale.gy800};
            background: ${c.grayScale.white};
            box-shadow: ${ds.ds100};
          }

          &[data-on='true'][data-accent='true'] {
            color: ${c.primary.pp500};
          }

          &[data-locked='true'] {
            color: ${c.grayScale.gy400};
          }
        }
      }

      .tooltip {
        ${t.body.s500};
        position: absolute;
        inset: calc(100% + 0.375rem) 1.25rem auto auto;
        z-index: 30;
        display: flex;
        flex-direction: column;
        gap: ${s.s8};
        width: 14.625rem;
        padding: 0.75rem ${s.s16};
        color: ${c.grayScale.white};
        background: ${c.grayScale.gy800};
        border-radius: ${r.r12};
        box-shadow: ${ds.ds200};

        &::before {
          position: absolute;
          inset: -0.375rem 2.5625rem auto auto;
          width: 1rem;
          height: 0.375rem;
          content: '';
          background: ${c.grayScale.gy800};
          clip-path: polygon(50% 0, 100% 100%, 0 100%);
        }

        > div {
          display: flex;
          gap: ${s.s8};
          align-items: center;
          color: ${c.accent.lm};
        }

        .bar {
          flex: 1;
          height: 0.3125rem;
          background: linear-gradient(
            90deg,
            ${c.accent.lm} var(--p),
            ${c.grayScale.white} var(--p)
          );
          border-radius: 0.1875rem;
        }
      }

      @media (hover: hover) and (pointer: fine) {
        .icon:hover:not(:disabled),
        .cat:hover {
          background: ${c.grayScale.gy100};
        }
      }
    }

    > main {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
      padding: 0 ${s.s24} ${s.s16};
    }

    .empty,
    .behind,
    .card {
      border-radius: 1.75rem;
      box-shadow: ${ds.ds300};
    }

    .empty {
      display: grid;
      flex: 1;
      place-items: center;
      min-height: 22rem;
      background: ${c.grayScale.white};
    }

    .deck {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 22rem;
      user-select: none;

      .sk-card,
      .sk-cart {
        flex: 1;
        min-width: 0;
        border-radius: 1.75rem;
      }

      .behind,
      .card {
        overflow: hidden;
        background: ${c.grayScale.gy200};
      }

      .behind {
        position: absolute;
        inset: 0.625rem 0.5rem -0.625rem;
        pointer-events: none;
        opacity: 0.9;
        transform: scale(0.97);

        div {
          position: absolute;
          left: 5.85%;
          background: ${c.grayScale.gy400};
          border-radius: ${r.full};
        }
      }

      .stamp {
        ${t.header.h2};
        position: absolute;
        z-index: 6;
        padding: ${s.s8} ${s.s16};
        color: ${c.grayScale.white};
        white-space: nowrap;
        pointer-events: none;
        border: 0.1875rem solid currentcolor;
        border-radius: ${r.r12};
        opacity: 0;

        &.like {
          inset: 2.5rem auto auto 2.5rem;
          background: ${c.primary.pp500};
          border-color: ${c.primary.pp500};
        }

        &.dislike {
          inset: 2.5rem 2.5rem auto auto;
          color: ${c.grayScale.gy800};
          background: ${c.grayScale.white};
        }

        &.skip {
          inset: 4.5rem auto auto 50%;
          background: ${c.transparency.bk65};
        }
      }

      .card {
        position: relative;
        z-index: 2;
        flex: 1;
        min-height: 0;
        color: ${c.grayScale.white};
        touch-action: none;
        will-change: transform, opacity;

        > img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }
      }

      .placeholder {
        ${t.body.m500};
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        padding-bottom: 5rem;
        color: ${c.grayScale.gy600};
        pointer-events: none;
      }

      .progress {
        position: absolute;
        inset: 0.75rem ${s.s16} auto;
        z-index: 3;
        display: flex;
        gap: ${s.s4};
        height: 0.1875rem;
        pointer-events: none;

        span {
          flex: 1;
          background: ${c.transparency.wt40};
          border-radius: 0.125rem;
          transition: background 180ms ease;

          &[data-active='true'] {
            background: ${c.grayScale.white};
          }
        }
      }

      .badge {
        ${t.body.m600};
        position: absolute;
        inset: 2.5rem auto auto ${s.s16};
        z-index: 3;
        display: flex;
        gap: ${s.s4};
        padding: ${s.s8} 0.75rem;
        white-space: nowrap;
        pointer-events: none;
        background: ${c.transparency.bk32};
        border-radius: ${r.r16};
        backdrop-filter: blur(0.375rem);

        span:last-child {
          color: ${c.accent.lm};
        }
      }

      .wish,
      .detail-arrow {
        position: absolute;
        z-index: 4;
        display: grid;
        place-items: center;
        filter: drop-shadow(0 0.0625rem 0.125rem rgb(0 0 0 / 32%));
      }

      .wish {
        inset: 2.25rem ${s.s16} auto auto;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: ${r.full};

        &::before {
          position: absolute;
          inset: -0.25rem;
          content: '';
        }

        &[data-wished='true'] {
          color: ${c.status.rd};
        }
      }

      .detail-arrow {
        inset: auto 0.625rem 7.1875rem auto;
        width: 2.75rem;
        height: 2.75rem;
      }

      .scrim {
        position: absolute;
        inset: auto 0 0;
        z-index: 3;
        padding: 4rem ${s.s24} 5.5rem;
        background: linear-gradient(transparent 0%, rgb(17 17 17 / 48%) 42%, rgb(17 17 17 / 85%));

        h2 {
          ${t.header.h2};
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .info {
        display: flex;
        flex-direction: column;
        gap: ${s.s8};
        width: 100%;
        padding-right: 2.25rem;
        text-align: left;
      }

      .meta {
        ${t.body.s400};
        display: flex;
        gap: ${s.s4};
        align-items: center;
        color: ${c.grayScale.gy400};
        white-space: nowrap;
      }

      .price {
        display: flex;
        gap: ${s.s8};
        align-items: baseline;
        white-space: nowrap;

        strong {
          ${t.header.h4};
        }

        del {
          ${t.body.s400};
          color: ${c.transparency.wt70};
          text-decoration: line-through;
        }
      }

      .actions {
        position: absolute;
        inset: auto ${s.s16} 0.625rem;
        z-index: 5;
        display: flex;
        gap: ${s.s8};
        align-items: center;
        height: 3.5rem;

        button {
          height: 3.5rem;
          color: ${c.grayScale.white};
          border-radius: 1.75rem;
        }
      }

      .circle {
        display: grid;
        flex-shrink: 0;
        place-items: center;
        width: 3.5rem;
        background: ${c.transparency.bk32};
        backdrop-filter: blur(0.375rem);

        &[data-dimmed='true'] {
          opacity: 0.5;
        }

        &:disabled {
          cursor: default;
        }
      }

      .cart-btn {
        ${t.body.xl500};
        display: inline-flex;
        flex: 1;
        gap: ${s.s8};
        align-items: center;
        justify-content: center;
        min-width: 0;
        padding: 0 ${s.s24};
        white-space: nowrap;
        background: ${c.primary.pp500};
        box-shadow: ${ds.ds200};

        &:disabled {
          cursor: not-allowed;
          background: ${c.grayScale.gy400};
          box-shadow: none;
        }
      }
    }

    button:active:not(:disabled, .info) {
      transform: scale(0.95);
    }
  `}
`;

export const WishBadge = styled(CountBadge)`
  position: absolute;
  inset: 0.1875rem auto auto 1.4375rem;
`;

export const SwipeGuideWrap = styled.div`
  ${({ theme: { colors: c, spacing: s, typography: t } }) => css`
    position: fixed;
    inset: 50% auto auto 50%;
    display: flex;
    flex-direction: column;
    gap: ${s.s16};
    align-items: center;
    width: min(calc(100% - 3rem), 21.375rem);
    white-space: nowrap;
    pointer-events: none;
    transform: translate(-50%, -56%);

    > p {
      ${t.header.h3};
      color: ${c.grayScale.white};
    }

    > div {
      position: relative;
      width: 21.375rem;
      height: 15.5rem;
    }

    img,
    span {
      position: absolute;
    }

    span {
      ${t.body.m600};
      color: ${c.accent.lm};
      filter: drop-shadow(0 0.0625rem 0.1875rem rgb(0 0 0 / 50%));
    }
  `}
`;

export const PointerStem = styled(TourS.Pointer)<{ $lh: string }>`
  &::before {
    height: ${({ $lh }) => $lh};
  }
`;

export const FullscreenContent = styled(TourS.Root)`
  ${({ theme: { colors: c, spacing: s, typography: t } }) => css`
    justify-content: space-between;
    padding: 2.5rem ${s.s24} calc(${s.s24} + env(safe-area-inset-bottom));
    color: ${c.grayScale.white};
    background: ${c.transparency.bk85};

    &,
    .center,
    .footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
    }

    .center {
      flex: 1;
      gap: ${s.s16};
      justify-content: center;
      text-align: center;
      animation: ${popIn} 280ms cubic-bezier(0.22, 1, 0.36, 1);

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    }

    h2 {
      ${t.header.h2};
    }

    p {
      ${t.body.l400};
      margin-top: -0.5rem;
      white-space: pre-line;
    }

    .footer {
      gap: ${s.s8};
    }

    .stage {
      position: relative;
      display: grid;
      place-items: center;
      width: 16.5rem;
      height: 12.5rem;

      > img {
        position: absolute;
        pointer-events: none;
      }
    }
  `}
`;
