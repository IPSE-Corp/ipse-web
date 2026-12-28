import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createGlass, type GlassState } from './glass';
import { goTo, reduced, scene, scrub } from './scroll';

export function hero() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-glass]')!;
  const caps = [...root.querySelectorAll<HTMLElement>('[data-cap]')];
  const first = root.querySelector<HTMLElement>('[data-first]')!;
  const s: GlassState = { x: 0, y: 0, scale: 1, reveal: 300, night: 0, panX: 0, zoom: 1.06, intro: 1 };

  /* four camera positions along the logo, in logo units */
  const frames = () => {
    const w = innerWidth, full = root.querySelector<HTMLElement>('.stage')!.clientHeight, h = root.querySelector<HTMLElement>('.safe')!.clientHeight, wide = w >= 900;
    const headScale = wide ? Math.min((h * 0.97) / 655, (w * 0.5) / 533) : Math.min((w * 0.94) / 533, (h * 0.43) / 655);
    const left = wide ? w * 0.005 : (w - 533 * headScale) / 2, top = wide ? h * 0.055 : 88;
    const railScale = wide ? Math.min((h * 0.78) / 740, w / 1300) : (h * 0.56) / 740;
    const markScale = wide ? Math.min((w * 0.86) / 3109, (h * 0.52) / 740) : (w * 0.9) / 3109;
    /* the rails always grow to just past the right edge of the view, so no cut end is ever left standing */
    const at = (scale: number, px: number, py: number, lx: number, ly: number) => ({ scale, x: lx - (px - w / 2) / scale, y: ly - (py - full / 2) / scale, reveal: lx + (w - px) / scale + 260 });
    return {
      head: at(headScale, left, top, 0, 0),
      ip: at(railScale, w * (wide ? 0.53 : 0.5), h * (wide ? 0.055 : 0.1), 1080, 0),
      s: at(railScale, w * (wide ? 0.44 : 0.45), h * (wide ? 0.045 : 0.1), 1960, 0),
      mark: at(markScale, w / 2, h * (wide ? 0.4 : 0.42), 1554, 370),
    };
  };

  /* Three moves of equal length. Each one starts at once and slows into its resting place;
     the city drifts the whole way, so the picture is never frozen under your hand. */
  let tl: gsap.core.Timeline | null = null, off: (() => void) | null = null;
  const build = () => {
    off?.(); tl?.scrollTrigger?.kill(); tl?.kill();
    const f = frames();
    Object.assign(s, f.head, { reveal: 300, night: 0, panX: 0, zoom: 1.06 });
    if (reduced) return;
    gsap.set(caps, { autoAlpha: 0, y: 0 }); gsap.set(first, { autoAlpha: 1, x: 0 });
    tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub } });
    const show = (c: HTMLElement, t: number) => tl!.fromTo(c, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, t);
    const hide = (c: HTMLElement, t: number) => tl!.to(c, { autoAlpha: 0, y: -34, duration: 0.22, ease: 'power1.in' }, t);
    const move = (to: object, t: number) => tl!.to(s, { ...to, duration: 1, ease: 'sine.inOut' }, t);
    tl.to(s, { panX: 0.09, duration: 3 }, 0);
    tl.to(first, { autoAlpha: 0, x: -innerWidth * 0.12, duration: 0.42, ease: 'power1.in' }, 0);
    move({ ...f.ip, night: 0.35 }, 0); show(caps[0], 0.68); hide(caps[0], 1.06);
    move({ ...f.s, night: 0.6 }, 1); show(caps[1], 1.68); hide(caps[1], 2.06);
    move({ ...f.mark, reveal: 3400, night: 0.72, zoom: 1 }, 2); show(caps[2], 2.68);
    off = scene(tl.scrollTrigger!, [0, 1 / 3, 2 / 3, 1]);
  };
  build();
  let w = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - w) > 2) { w = innerWidth; build(); ScrollTrigger.refresh(); } });

  /* keep One World Trade in frame on narrow screens */
  const focus = () => (innerWidth < 900 ? -0.1 : 0);
  createGlass(canvas, `${import.meta.env.BASE_URL.replace(/\/+$/, '')}/gl/manhattan.webp`, s, focus)
    .then(() => { root.setAttribute('data-live', ''); if (!reduced) gsap.from(s, { intro: 1.16, duration: 2.4, ease: 'power3.out' }); })
    .catch((e) => console.info('Glass unavailable, showing the photograph.', e.message));

  const cue = root.querySelector<HTMLElement>('[data-cue]')!;
  cue.addEventListener('click', () => { const t = tl?.scrollTrigger; if (t) goTo(t, 1); });
  if (!reduced) ScrollTrigger.create({ trigger: root, start: 'top top', end: '+=160', onUpdate: (t) => { cue.style.opacity = String(1 - t.progress); cue.style.visibility = t.progress > 0.98 ? 'hidden' : 'visible'; } });

  if (!reduced) gsap.from(first.querySelectorAll('.step, .lede'), { y: 70, autoAlpha: 0, duration: 1.3, ease: 'power3.out', stagger: 0.1, delay: 0.15 });
}
