import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import type { SwipeDirection } from '@/stores/useSwipeStore';

const SPRING = 'transform 320ms cubic-bezier(0.22, 1.28, 0.36, 1), opacity 220ms ease';
type ElKey = 'card' | 'behind' | 'like' | 'dislike' | 'skip';
type Els = Partial<Record<ElKey, HTMLDivElement | null>>;
type Pt = [number, number, number];
type Ptr = ReactPointerEvent<HTMLDivElement>;
type Drag = { id: number; t: EventTarget | null; o: [number, number]; m: boolean; pts: Pt[] };

const isReduced = () =>
  typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const isInteractive = (t: EventTarget | null) =>
  t instanceof Element &&
  !t.closest('[data-drag-passthrough="true"]') &&
  Boolean(t.closest('button, a, [role="button"], [data-no-drag="true"]'));

const setTr = (e: Els, c: string, s = c, b = c) => {
  if (e.card) e.card.style.transition = c;
  if (e.behind) e.behind.style.transition = b;
  for (const el of [e.like, e.dislike, e.skip]) if (el) el.style.transition = s;
};

const show = (el: HTMLDivElement | null | undefined, p: number, base: string, min = 0.86) => {
  if (!el) return;
  el.style.opacity = String(p);
  el.style.transform = `${base} scale(${min + p * (1 - min)})`;
};

const paint = (e: Els, x: number, y: number, opacity = 1) => {
  if (e.card) {
    e.card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.max(-14, Math.min(14, x * 0.045))}deg)`;
    e.card.style.opacity = String(opacity);
  }
  const [ax, h] = [Math.abs(x), Math.abs(x) >= Math.abs(y)];
  show(e.like, h && x > 14 ? Math.min((x - 14) / 82, 1) : 0, 'rotate(-14deg)');
  show(e.dislike, h && x < -14 ? Math.min((-x - 14) / 82, 1) : 0, 'rotate(14deg)');
  show(e.skip, !h && y < -18 ? Math.min((-y - 18) / 82, 1) : 0, 'translateX(-50%)', 0.88);
  if (e.behind) {
    const k = Math.min(Math.max(ax, Math.max(0, -y)) / 96, 1);
    e.behind.style.opacity = String(0.9 + k * 0.1);
    e.behind.style.transform = `scale(${0.97 + k * 0.03})`;
  }
};

const pickDir = (x: number, y: number, vx: number, vy: number): SwipeDirection | null => {
  const [h, avx, avy] = [Math.abs(x) >= Math.abs(y), Math.abs(vx), Math.abs(vy)];
  if ((vx >= 480 && avx > avy && x >= 32) || (h && x >= 96)) return 'like';
  if ((vx <= -480 && avx > avy && x <= -32) || (h && x <= -96)) return 'dislike';
  if ((vy <= -480 && avy >= avx && y <= -32) || (!h && y <= -96)) return 'skip';
  return null;
};

export function useSwipePhysics(opts: {
  disabled?: boolean;
  onCommit: (dir: SwipeDirection) => void;
  onTap?: (rx: number, target: EventTarget | null) => void;
}) {
  const optsRef = useRef(opts);
  const els = useRef<Els>({});
  const g = useRef({
    t: 0,
    x: 0,
    y: 0,
    exit: false,
    d: null as Drag | null,
    commit: null as (() => void) | null,
  });

  useEffect(() => void (optsRef.current = opts));
  useEffect(() => {
    const s = g.current;
    return () => {
      const pending = s.t ? s.commit : null;
      clearTimeout(s.t);
      s.t = 0;
      s.exit = false;
      s.commit = null;
      pending?.();
    };
  }, []);

  const bind = useCallback(
    (k: ElKey) => (el: HTMLDivElement | null) => void (els.current[k] = el),
    [],
  );
  const resetInstant = useCallback(() => {
    const s = g.current;
    const pending = s.t ? s.commit : null;
    clearTimeout(s.t);
    Object.assign(s, { t: 0, x: 0, y: 0, exit: false, d: null, commit: null });
    setTr(els.current, 'none');
    paint(els.current, 0, 0);
    pending?.();
  }, []);

  const snapHome = () => {
    g.current.x = g.current.y = 0;
    const t = isReduced() ? ['none', 'none', 'none'] : [SPRING, '180ms ease', '280ms ease-out'];
    setTr(els.current, t[0], t[1], t[2]);
    paint(els.current, 0, 0);
  };

  const fling = (dir: SwipeDirection, vx = 0, vy = 0) => {
    const s = g.current;
    if (s.exit) return;
    clearTimeout(s.t);
    s.exit = true;
    const rm = isReduced();
    const ms = rm ? 120 : Math.round(250 * (1 - Math.min(Math.hypot(vx, vy) / 2400, 0.45)));
    const tr = rm
      ? 'opacity 120ms ease'
      : `transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${ms}ms ease-out`;
    setTr(els.current, tr, rm ? tr : `${ms}ms ease-out`);
    s.x = rm ? 0 : dir === 'like' ? 480 : dir === 'dislike' ? -480 : s.x * 0.4;
    s.y = rm ? 0 : dir === 'skip' ? -680 : s.y + 24;
    paint(els.current, s.x, s.y, rm ? 0 : 0.65);
    const onCommit = optsRef.current.onCommit;
    s.commit = () => onCommit(dir);
    s.t = window.setTimeout(() => {
      const fn = s.commit;
      s.t = 0;
      s.exit = false;
      s.commit = null;
      fn?.();
    }, ms);
  };

  const onPointerDown = (e: Ptr) => {
    const s = g.current;
    const { clientX: cx, clientY: cy, pointerId: id, target: t } = e;
    if (optsRef.current.disabled || s.exit || s.d || e.button > 0 || isInteractive(t)) return;
    const mat =
      els.current.card && new DOMMatrixReadOnly(getComputedStyle(els.current.card).transform);
    const [bx, by] = [(s.x = mat?.m41 ?? 0), (s.y = mat?.m42 ?? 0)];
    setTr(els.current, 'none');
    paint(els.current, bx, by);
    const pt: Pt = [cx, cy, performance.now()];
    s.d = { id, t, o: [cx - bx, cy - by], m: false, pts: [pt] };
    try {
      e.currentTarget.setPointerCapture(id);
    } catch {
      // 합성 이벤트 무시
    }
  };

  const onPointerMove = (e: Ptr) => {
    const { d } = g.current;
    if (!d || d.id !== e.pointerId) return;
    const { clientX: cx, clientY: cy } = e;
    if (!d.m && Math.hypot(cx - d.pts[0][0], cy - d.pts[0][1]) < 10) return;
    d.m = true;
    const now = performance.now();
    d.pts.push([cx, cy, now]);
    while (d.pts.length > 2 && now - d.pts[0][2] > 100) d.pts.shift();
    const ny = cy - d.o[1];
    g.current.x = cx - d.o[0];
    g.current.y = ny > 0 ? (ny * 63) / (180 + 0.35 * ny) : ny;
    paint(els.current, g.current.x, g.current.y);
  };

  const finish = (e: Ptr, cancelled: boolean) => {
    const s = g.current;
    const d = s.d;
    if (!d || d.id !== e.pointerId) return;
    s.d = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (cancelled) return snapHome();
    if (!d.m) {
      if (Math.abs(s.x) > 0.5 || Math.abs(s.y) > 0.5) return snapHome();
      const r = els.current.card?.getBoundingClientRect();
      if (optsRef.current.onTap && r)
        optsRef.current.onTap(r.width > 0 ? (e.clientX - r.left) / r.width : 0.5, d.t);
      return;
    }
    const first = d.pts[0];
    const last = d.pts[d.pts.length - 1];
    const dt = performance.now() - last[2] <= 80 ? (last[2] - first[2]) / 1000 : 0;
    const [vx, vy] = dt > 0.004 ? [(last[0] - first[0]) / dt, (last[1] - first[1]) / dt] : [0, 0];
    const dir = pickDir(s.x, s.y, vx, vy);
    return dir ? fling(dir, vx, vy) : snapHome();
  };

  const onCancel = (e: Ptr) => finish(e, true);
  return {
    bind,
    fling,
    resetInstant,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: Ptr) => finish(e, false),
      onPointerCancel: onCancel,
      onLostPointerCapture: onCancel,
    },
  };
}
