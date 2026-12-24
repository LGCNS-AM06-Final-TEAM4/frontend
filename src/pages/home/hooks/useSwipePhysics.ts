import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { SwipeDirection } from '@/stores/useSwipeStore';

const DRAG_START_PX = 10;
const COMMIT_DISTANCE_PX = 96;
const COMMIT_VELOCITY_PX_S = 480;
const MIN_FLICK_DISTANCE_PX = 32;
const MAX_ROTATION_DEG = 14;
const SPRING_STIFFNESS = 380;
const SPRING_DAMPING = 28;
const SETTLE_EPSILON = 0.5;
const VELOCITY_EPSILON = 8;

const STALE_VELOCITY_MS = 80;

interface PointerSample {
  x: number;
  y: number;
  t: number;
}

interface UseSwipePhysicsOptions {
  disabled?: boolean;
  onCommit: (direction: SwipeDirection) => void;
  onTap?: (relativeX: number, target: EventTarget | null) => void;
}

const rubberband = (overshoot: number, dimension = 180, constant = 0.35) =>
  (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isInteractiveTarget = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return false;
  if (target.closest('[data-drag-passthrough="true"]')) return false;
  return Boolean(target.closest('button, a, [role="button"], [data-no-drag="true"]'));
};

export function useSwipePhysics({ disabled = false, onCommit, onTap }: UseSwipePhysicsOptions) {
  const cardRef = useRef<HTMLDivElement>(null);
  const behindRef = useRef<HTMLDivElement>(null);
  const likeStampRef = useRef<HTMLDivElement>(null);
  const dislikeStampRef = useRef<HTMLDivElement>(null);
  const skipStampRef = useRef<HTMLDivElement>(null);

  const rafRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const downTargetRef = useRef<EventTarget | null>(null);
  const posRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const grabStartRef = useRef({ x: 0, y: 0, baseX: 0, baseY: 0 });
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const exitingRef = useRef(false);
  const samplesRef = useRef<PointerSample[]>([]);

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const renderFrame = useCallback((x: number, y: number, opacity = 1) => {
    posRef.current = { x, y };
    const card = cardRef.current;
    if (card) {
      const rotation = Math.max(-MAX_ROTATION_DEG, Math.min(MAX_ROTATION_DEG, x * 0.045));
      card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`;
      card.style.opacity = String(opacity);
    }

    const absX = Math.abs(x);
    const absY = Math.abs(y);
    const horizontalDominant = absX >= absY;
    const likeProgress = horizontalDominant && x > 14 ? Math.min((x - 14) / 82, 1) : 0;
    const dislikeProgress = horizontalDominant && x < -14 ? Math.min((-x - 14) / 82, 1) : 0;
    const skipProgress = !horizontalDominant && y < -18 ? Math.min((-y - 18) / 82, 1) : 0;

    if (likeStampRef.current) {
      likeStampRef.current.style.opacity = String(likeProgress);
      likeStampRef.current.style.transform = `rotate(-14deg) scale(${0.86 + likeProgress * 0.14})`;
    }
    if (dislikeStampRef.current) {
      dislikeStampRef.current.style.opacity = String(dislikeProgress);
      dislikeStampRef.current.style.transform = `rotate(14deg) scale(${0.86 + dislikeProgress * 0.14})`;
    }
    if (skipStampRef.current) {
      skipStampRef.current.style.opacity = String(skipProgress);
      skipStampRef.current.style.transform = `translateX(-50%) scale(${0.88 + skipProgress * 0.12})`;
    }

    if (behindRef.current) {
      const travel = Math.min(Math.max(absX, Math.max(0, -y)) / COMMIT_DISTANCE_PX, 1);
      behindRef.current.style.opacity = String(0.9 + travel * 0.1);
      behindRef.current.style.transform = `scale(${0.97 + travel * 0.03})`;
    }
  }, []);

  const resetInstant = useCallback(() => {
    cancelAnimation();
    pointerIdRef.current = null;
    downTargetRef.current = null;
    draggingRef.current = false;
    movedRef.current = false;
    exitingRef.current = false;
    velRef.current = { x: 0, y: 0 };
    renderFrame(0, 0, 1);
  }, [cancelAnimation, renderFrame]);

  useEffect(() => cancelAnimation, [cancelAnimation]);

  const animateSpringHome = useCallback(
    (initialVx: number, initialVy: number) => {
      cancelAnimation();
      if (prefersReducedMotion()) {
        renderFrame(0, 0, 1);
        return;
      }

      let x = posRef.current.x;
      let y = posRef.current.y;
      let vx = initialVx;
      let vy = initialVy;
      let prevTime = performance.now();

      const step = (now: number) => {
        const dt = Math.min((now - prevTime) / 1000, 0.032);
        prevTime = now;

        const ax = -SPRING_STIFFNESS * x - SPRING_DAMPING * vx;
        const ay = -SPRING_STIFFNESS * y - SPRING_DAMPING * vy;
        vx += ax * dt;
        vy += ay * dt;
        x += vx * dt;
        y += vy * dt;

        velRef.current = { x: vx, y: vy };
        renderFrame(x, y, 1);

        const settled =
          Math.abs(x) < SETTLE_EPSILON &&
          Math.abs(y) < SETTLE_EPSILON &&
          Math.abs(vx) < VELOCITY_EPSILON &&
          Math.abs(vy) < VELOCITY_EPSILON;

        if (settled) {
          velRef.current = { x: 0, y: 0 };
          rafRef.current = null;
          renderFrame(0, 0, 1);
          return;
        }
        rafRef.current = window.requestAnimationFrame(step);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, renderFrame],
  );

  const fling = useCallback(
    (direction: SwipeDirection, initialVx = 0, initialVy = 0) => {
      if (exitingRef.current) return;
      cancelAnimation();
      exitingRef.current = true;

      if (prefersReducedMotion()) {
        renderFrame(0, 0, 0);
        exitTimerRef.current = window.setTimeout(() => {
          exitTimerRef.current = null;
          exitingRef.current = false;
          onCommit(direction);
        }, 120);
        return;
      }

      const startX = posRef.current.x;
      const startY = posRef.current.y;
      const targetX = direction === 'like' ? 480 : direction === 'dislike' ? -480 : startX * 0.4;
      const targetY = direction === 'skip' ? -680 : startY + 24;
      const speedBoost = Math.min(Math.hypot(initialVx, initialVy) / 2400, 0.45);
      const durationMs = Math.round(250 * (1 - speedBoost));
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextX = startX + (targetX - startX) * eased;
        const nextY = startY + (targetY - startY) * eased;
        renderFrame(nextX, nextY, Math.max(0, 1 - progress * 0.35));

        if (progress < 1) {
          rafRef.current = window.requestAnimationFrame(step);
          return;
        }
        rafRef.current = null;
        exitingRef.current = false;
        onCommit(direction);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, onCommit, renderFrame],
  );

  const computeVelocity = (releaseTime: number) => {
    const samples = samplesRef.current;
    if (samples.length < 2) return { vx: 0, vy: 0 };
    const last = samples[samples.length - 1];
    // 끌고 멈춘 뒤 놓은 경우 과거 속도로 플링 오인식되는 것을 방지
    if (releaseTime - last.t > STALE_VELOCITY_MS) return { vx: 0, vy: 0 };
    const first = samples[0];
    const dt = (last.t - first.t) / 1000;
    if (dt <= 0.004) return { vx: 0, vy: 0 };
    return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
  };

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (disabled || exitingRef.current || draggingRef.current || e.button > 0) return;
      if (isInteractiveTarget(e.target)) return;

      // 스프링 복귀 중이라도 현재 화면 위치에서 즉시 잡아 이어서 조작 가능
      cancelAnimation();
      pointerIdRef.current = e.pointerId;
      downTargetRef.current = e.target;
      draggingRef.current = true;
      movedRef.current = false;
      grabStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        baseX: posRef.current.x,
        baseY: posRef.current.y,
      };
      samplesRef.current = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // 합성 이벤트 또는 캡처 불가 환경에서는 무시
      }
    },
    [cancelAnimation, disabled],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;

      const rawDx = e.clientX - grabStartRef.current.x;
      const rawDy = e.clientY - grabStartRef.current.y;
      if (!movedRef.current && Math.hypot(rawDx, rawDy) < DRAG_START_PX) return;
      movedRef.current = true;

      const now = performance.now();
      samplesRef.current.push({ x: e.clientX, y: e.clientY, t: now });
      while (samplesRef.current.length > 5 && now - samplesRef.current[0].t > 100) {
        samplesRef.current.shift();
      }

      const nextX = grabStartRef.current.baseX + rawDx;
      const candidateY = grabStartRef.current.baseY + rawDy;
      const nextY = candidateY > 0 ? rubberband(candidateY) : candidateY;
      renderFrame(nextX, nextY, 1);
    },
    [renderFrame],
  );

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
      const wasMoved = movedRef.current;
      const downTarget = downTargetRef.current;
      draggingRef.current = false;
      movedRef.current = false;
      pointerIdRef.current = null;
      downTargetRef.current = null;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const { x, y } = posRef.current;
      const isDisplaced = Math.abs(x) > SETTLE_EPSILON || Math.abs(y) > SETTLE_EPSILON;

      if (!wasMoved && !cancelled) {
        if (isDisplaced) {
          animateSpringHome(0, 0);
          return;
        }
        if (onTap && cardRef.current) {
          const rect = cardRef.current.getBoundingClientRect();
          const relativeX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
          onTap(relativeX, downTarget);
        }
        return;
      }

      if (cancelled) {
        animateSpringHome(0, 0);
        return;
      }

      const { vx, vy } = computeVelocity(performance.now());
      const horizontalDominant = Math.abs(x) >= Math.abs(y);
      const isLikeFlick =
        vx >= COMMIT_VELOCITY_PX_S && Math.abs(vx) > Math.abs(vy) && x >= MIN_FLICK_DISTANCE_PX;
      const isDislikeFlick =
        vx <= -COMMIT_VELOCITY_PX_S && Math.abs(vx) > Math.abs(vy) && x <= -MIN_FLICK_DISTANCE_PX;
      const isSkipFlick =
        vy <= -COMMIT_VELOCITY_PX_S && Math.abs(vy) >= Math.abs(vx) && y <= -MIN_FLICK_DISTANCE_PX;

      if (isLikeFlick || (horizontalDominant && x >= COMMIT_DISTANCE_PX)) {
        fling('like', vx, vy);
        return;
      }
      if (isDislikeFlick || (horizontalDominant && x <= -COMMIT_DISTANCE_PX)) {
        fling('dislike', vx, vy);
        return;
      }
      if (isSkipFlick || (!horizontalDominant && y <= -COMMIT_DISTANCE_PX)) {
        fling('skip', vx, vy);
        return;
      }

      animateSpringHome(vx, vy);
    },
    [animateSpringHome, fling, onTap],
  );

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => finishDrag(e, false),
    [finishDrag],
  );

  const handlePointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => finishDrag(e, true),
    [finishDrag],
  );

  return {
    cardRef,
    behindRef,
    likeStampRef,
    dislikeStampRef,
    skipStampRef,
    fling,
    resetInstant,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onLostPointerCapture: handlePointerCancel,
    },
  };
}
