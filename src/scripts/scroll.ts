/* One engine for everything that moves with the scroll.

   - The page is smoothed once, here. Scenes are drawn directly from the page position,
     in the same frame, so nothing trails the hand.
   - A scene knows its resting places. If a gesture ends between two of them, the page
     carries on, with the speed it already has, to the next one. Any new input takes over.
   - Space and Page Down move one scene step. Reduced motion turns all of it off. */
import Lenis from 'lenis';
import type { VirtualScrollData } from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
/** For scrubbed animations: exact with a wheel (the page is already smooth), lightly eased under a finger. */
export const scrub = touch ? 0.25 : true;
const clamp = gsap.utils.clamp;

interface Scene { trigger: ScrollTrigger; rests: number[]; still: (gap: number) => number }
const scenes: Scene[] = [];
/** rests: progress values where the scene is complete. still: how much of each end of a gap is motionless (0.5 = all of it). */
export function scene(trigger: ScrollTrigger, rests: number[], still: number | ((gap: number) => number) = 0.05) {
  const s: Scene = { trigger, rests, still: typeof still === 'function' ? still : () => still };
  scenes.push(s);
  return () => void scenes.splice(scenes.indexOf(s), 1);
}
const at = (y: number) => scenes.find(({ trigger: t }) => y > t.start - 1 && y < t.end + 1);
const pos = (s: Scene, i: number) => s.trigger.start + s.rests[i] * (s.trigger.end - s.trigger.start);

/* a critically damped spring that tightens gradually: it takes over at the speed the page
   already has, so the hand-over cannot be felt, and it arrives without overshoot --------- */
let stop: (() => void) | null = null;
let speed = 0; // px per second, the same on 60 and 120 Hz screens
function glide(to: number, stiffness = 5.2, v0?: number) {
  if (!lenis) { scrollTo({ top: to }); return; }
  stop?.();
  const t0 = performance.now();
  let x = scrollY - to, v = v0 ?? speed, last = t0;
  const most = Math.abs(x) * stiffness * 0.8; v = clamp(-most, most, v);
  const tick = () => {
    const now = performance.now(), dt = Math.min(0.034, (now - last) / 1000); last = now;
    const r = Math.min(1, (now - t0) / 420), k = stiffness * (0.25 + 0.75 * r * r * (3 - 2 * r));
    const a = v + k * x, e = Math.exp(-k * dt);
    const nx = (x + a * dt) * e; v = (v - k * a * dt) * e; x = nx;
    const done = Math.abs(x) < 0.9 && Math.abs(v) < 24;
    lenis!.scrollTo(done ? to : to + x, { immediate: true, force: true });
    if (done) stop?.();
  };
  gsap.ticker.add(tick, false, true);
  stop = () => { gsap.ticker.remove(tick); stop = null; };
}

/** Travel to a position. Far away, the page fades across instead of racing through every scene. */
export function go(to: number) {
  to = clamp(0, ScrollTrigger.maxScroll(window), to);
  if (reduced || !lenis) { scrollTo({ top: to }); return; }
  const main = document.querySelector<HTMLElement>('main')!;
  if (Math.abs(to - scrollY) < innerHeight * 3) return glide(to, 4.6, 0);
  stop?.();
  main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, easing: 'ease-in', fill: 'forwards' }).finished.then((out) => {
    lenis!.scrollTo(to, { immediate: true, force: true });
    requestAnimationFrame(() => requestAnimationFrame(() => { main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); out.cancel(); }));
  });
}

/** Travel to resting place i of the scene driven by this trigger. */
export const goTo = (t: ScrollTrigger, i: number) => { const s = scenes.find((x) => x.trigger === t); if (s) go(pos(s, i)); };

/* finish the move ------------------------------------------------------------------------ */
let dir = 1, idle = 0;
function settle() {
  if (!lenis || stop || lenis.isStopped) return;
  const y = lenis.targetScroll; // where the page is about to come to rest
  const s = at(y); if (!s) return;
  for (let i = 0; i < s.rests.length - 1; i++) {
    const a = pos(s, i), b = pos(s, i + 1);
    if (y < a || y > b) continue;
    const f = (y - a) / (b - a), z = s.still(i);
    if (f <= z || f >= 1 - z) return;
    return glide(dir > 0 ? (f > 0.16 ? b : a) : f < 0.84 ? a : b);
  }
}

/* input ----------------------------------------------------------------------------------- */
let sideways: (() => ScrollTrigger | undefined) | null = null;
/** A scene that moves sideways also follows sideways swipes. */
export const followSideways = (get: () => ScrollTrigger | undefined) => (sideways = get);

const virtualScroll = (d: VirtualScrollData) => {
  if (!d.event.type.includes('wheel')) return true;
  const t = sideways?.();
  if (t && Math.abs(d.deltaX) > Math.abs(d.deltaY) && scrollY >= t.start && scrollY <= t.end && !(scrollY <= t.start + 2 && d.deltaX < 0)) { d.deltaY = d.deltaX; d.deltaX = 0; }
  const size = Math.abs(d.deltaY); if (!size) return true;
  /* the fading tail of a trackpad flick must not fight a move that is already finishing */
  if (stop && size < 5 && Math.sign(d.deltaY) === dir) { if (d.event.cancelable) d.event.preventDefault(); return false; }
  stop?.();
  dir = Math.sign(d.deltaY);
  /* notched wheels need rounding off; a trackpad is already smooth and should feel direct */
  lenis!.options.lerp = size >= 60 ? 0.1 : 0.135;
  if (size >= 3) { clearTimeout(idle); idle = window.setTimeout(settle, 130); }
  return true;
};

export const lenis: Lenis | null = reduced ? null : new Lenis({ lerp: 0.12, anchors: { offset: -96 }, virtualScroll });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  let py = scrollY, pt = 0;
  gsap.ticker.add((t) => {
    lenis!.raf(t * 1000);
    const y = lenis!.animatedScroll, dt = t - pt; if (dt > 0.002) { speed = (y - py) / dt; py = y; pt = t; }
  });
  gsap.ticker.lagSmoothing(0);

  addEventListener('keydown', (e) => {
    const k = e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -1 : 0;
    if (!k || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.target as HTMLElement).closest?.('a,button,input,select,textarea,summary,dialog,[contenteditable],[role=tab]')) return;
    const s = at(scrollY); if (!s) return;
    const n = k > 0 ? s.rests.findIndex((_, i) => pos(s, i) > scrollY + 4) : s.rests.findLastIndex((_, i) => pos(s, i) < scrollY - 4);
    if (n < 0) return;
    e.preventDefault(); dir = k; glide(pos(s, n), 5.2, 0);
  });
  addEventListener('pointerdown', () => { stop?.(); clearTimeout(idle); });
}
(window as any).__lenis = lenis;

/* pictures are decoded before their chapter arrives, never while it is moving --------------- */
const ahead = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; ahead.unobserve(e.target);
  const imgs = [...e.target.querySelectorAll('img')].filter((i) => i.offsetParent);
  (async () => { for (const i of imgs) { i.loading = 'eager'; await i.decode().catch(() => {}); } })();
}), { rootMargin: '220% 0px' });
document.querySelectorAll('[data-chapter]').forEach((c) => ahead.observe(c));

addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
