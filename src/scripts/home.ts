import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { select } from './board';
import { followSideways, go, goTo, reduced, scene, scrub } from './scroll';

const clamp = gsap.utils.clamp;
const DESKTOP = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

/* From one step to the next: a short rest at each end, a soft move between. */
const REST = 0.13;
const stepped = (v: number) => { const i = Math.floor(v), t = clamp(0, 1, (v - i - REST) / (1 - 2 * REST)); return i + (1 - Math.cos(Math.PI * t)) / 2; };

/* Securitizor: six sheets of glass, five moves. */
export function securitizor() {
  const mm = gsap.matchMedia();
  mm.add(DESKTOP, () => {
    const root = document.querySelector<HTMLElement>('[data-sz]')!;
    const cards = [...root.querySelectorAll<HTMLElement>('[data-card]')];
    const bodies = cards.map((c) => c.children[1] as HTMLElement);
    const texts = [...root.querySelectorAll<HTMLElement>('[data-text]')];
    const idx = [...root.querySelectorAll<HTMLElement>('[data-idx]')];
    const giant = root.querySelector<HTMLElement>('[data-giant]')!;
    const sun = root.querySelector<HTMLElement>('[data-sun]')!;
    const last = cards.length - 1;
    let span = 0, on = -1;
    cards.forEach((c, i) => (c.parentElement!.style.zIndex = String(10 + last - i)));
    const render = (p: number) => {
      const v = stepped(p * last);
      cards.forEach((c, i) => {
        const o = i - v, gone = o <= -1 || o > 3;
        c.style.visibility = gone ? 'hidden' : 'visible';
        if (gone) return;
        c.style.transform = o >= 0 ? `translate3d(0, ${-o * 46}px, 0) scale(${1 - o * 0.065})` : `translate3d(0, ${o * 112}vh, 0) rotate(${o * 4}deg)`;
        c.style.opacity = String(o > 2 ? 3 - o : 1);
        bodies[i].style.opacity = String(clamp(0, 1, 1.2 - o * 1.7));
      });
      texts.forEach((t, i) => { const o = i - v, a = clamp(0, 1, 1 - Math.abs(o) * 2.4); t.style.opacity = String(a); t.style.visibility = a ? 'visible' : 'hidden'; t.style.transform = `translate3d(0, ${o * 80}px, 0)`; });
      /* the light and the great rails follow the scroll itself, so there is always movement in the hand */
      giant.style.transform = `translate3d(${-(0.03 + p * 0.95) * span}px, 0, 0)`;
      sun.style.transform = `translate3d(${(0.5 - p) * 44}vw, ${Math.sin(p * Math.PI) * 14 - 4}vh, 0)`;
      const now = Math.round(v);
      if (now !== on) { on = now; idx.forEach((l, i) => { l.classList.toggle('on', i === on); l.classList.toggle('done', i < on); i === on ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); }); }
    };
    const st = ScrollTrigger.create({ trigger: root.querySelector('[data-track]'), start: 'top top', end: 'bottom bottom', onUpdate: (s) => render(s.progress), onRefresh: (s) => { span = giant.offsetWidth - innerWidth; render(s.progress); } });
    const off = scene(st, cards.map((_, i) => i / last), REST);
    const clicks = idx.map((l, i) => { const f = () => goTo(st, i); l.addEventListener('click', f); return () => l.removeEventListener('click', f); });
    return () => { off(); st.kill(); clicks.forEach((f) => f()); [...cards, ...texts, ...bodies, giant, sun].forEach((c) => c.removeAttribute('style')); };
  });
}

/* The trade floor: the camera walks to the board until it is the whole screen. */
export function tradeFloor() {
  const mm = gsap.matchMedia();
  mm.add(DESKTOP, () => {
    const root = document.querySelector<HTMLElement>('[data-floor]')!;
    const scene_ = root.querySelector<HTMLElement>('[data-scene]')!;
    const slot = root.querySelector<HTMLElement>('[data-slot]')!;
    const head = root.querySelector<HTMLElement>('[data-floorhead]')!;
    const shade = root.querySelector<HTMLElement>('[data-shade]')!;
    const link = root.querySelector<HTMLElement>('[data-floorlink]')!;
    const board = slot.querySelector<HTMLElement>('[data-board]')!;
    const ids = [...board.querySelectorAll('[role=tab]')].map((t) => t.id.slice(4));
    let from = { s: 1, x: 0, y: 0 }, to = { x: 0, y: 0 };
    const measure = () => {
      const W = innerWidth, H = innerHeight, ar = 1600 / 914;
      const coverW = Math.max(W, H * ar);
      const bw = 0.6005, bh = 0.59; // share of the image the board occupies
      const S = Math.max(1.05, Math.min((W * 0.9) / (coverW * bw), (H - 150) / ((coverW / ar) * bh)));
      const w = coverW * S, h = w / ar;
      scene_.style.width = `${w}px`; scene_.style.left = '0'; scene_.style.top = '0';
      from = { s: 1 / S, x: (W - coverW) / 2, y: 62 };
      to = { x: W / 2 - (0.204 + bw / 2) * w, y: H / 2 + 34 - (0.04 + bh / 2) * h };
    };
    /* one long move to the board, then a short stretch of scroll per sector */
    const ARRIVE = 110 / 350;
    const ease = gsap.parseEase('sine.inOut');
    const render = (p: number) => {
      const z = ease(clamp(0, 1, p / ARRIVE));
      const s = from.s + (1 - from.s) * z;
      scene_.style.transform = `translate3d(${from.x + (to.x - from.x) * z}px, ${from.y + (to.y - from.y) * z}px, 0) scale(${s})`;
      const f = clamp(0, 1, p / (ARRIVE * 0.42));
      head.style.opacity = String(1 - f); head.style.transform = `translate3d(0, ${-f * 110}px, 0)`; head.style.visibility = f === 1 ? 'hidden' : 'visible';
      shade.style.opacity = String(1 - clamp(0, 1, p / (ARRIVE * 0.8)));
      link.style.opacity = String(clamp(0, 1, (p - ARRIVE * 0.9) / 0.05));
      select(board, ids[clamp(0, ids.length - 1, Math.round(((p - ARRIVE) / (1 - ARRIVE)) * (ids.length - 1)))]);
    };
    measure(); render(0);
    const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', onUpdate: (s) => render(s.progress), onRefreshInit: measure, onRefresh: (s) => render(s.progress) });
    const off = scene(st, [0, ...ids.map((_, i) => ARRIVE + (i / (ids.length - 1)) * (1 - ARRIVE))], (gap) => (gap ? 0.5 : 0.05));
    const pick = (e: Event) => goTo(st, (e as CustomEvent).detail + 1);
    board.addEventListener('pick', pick);
    return () => { off(); st.kill(); board.removeEventListener('pick', pick); [scene_, head, shade, link].forEach((e) => e.removeAttribute('style')); };
  });
}

/* The slates run past the projector at a constant rate: scroll distance is set from the length of the row. */
export function slate() {
  const mm = gsap.matchMedia();
  mm.add(DESKTOP, () => {
    const root = document.querySelector<HTMLElement>('[data-slate]')!;
    const row = root.querySelector<HTMLElement>('[data-row]')!;
    const beam = root.querySelector<HTMLElement>('[data-beam]')!;
    let travel = 0;
    const measure = () => { travel = row.scrollWidth - innerWidth; root.style.height = `${innerHeight + travel / 1.6}px`; };
    const render = (p: number) => {
      row.style.transform = `translate3d(${-p * travel}px, 0, 0)`;
      beam.style.opacity = String(0.95 - p * 0.5); beam.style.transform = `scale(${1 + p * 0.16})`;
    };
    measure();
    const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', onRefreshInit: measure, onUpdate: (s) => render(s.progress), onRefresh: (s) => render(s.progress) });
    followSideways(() => st);
    return () => { st.kill(); followSideways(() => undefined); [root, row, beam].forEach((e) => e.removeAttribute('style')); };
  });
}

export function instruments() {
  if (reduced) return;
  document.querySelectorAll<HTMLElement>('[data-ins]').forEach((p) => {
    const st = { trigger: p, start: 'top bottom', end: 'bottom top', scrub };
    gsap.fromTo(p.querySelector('[data-fig] svg'), { scale: 1.12, rotate: -2, yPercent: 7 }, { scale: 0.98, rotate: 0.6, yPercent: -4, ease: 'none', scrollTrigger: st });
    const o = p.querySelector('[data-fig] img'); if (o) gsap.fromTo(o, { yPercent: 10, scale: 1.15 }, { yPercent: -8, scale: 1.15, ease: 'none', scrollTrigger: st });
    p.querySelectorAll<HTMLElement>('[data-to]').forEach((b) => b.addEventListener('click', () => {
      const all = [...document.querySelectorAll<HTMLElement>('[data-ins]')], sec = p.parentElement!, i = +b.dataset.to!;
      go(sec.getBoundingClientRect().top + scrollY + all.slice(0, i).reduce((y, e) => y + e.offsetHeight, 0));
    }));
    gsap.from(p.querySelectorAll('.step'), { xPercent: (i) => (i ? 16 : -10), autoAlpha: 0, duration: 1.2, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: p, start: 'top 45%' } });
  });
}

export function peopleIndex() {
  const root = document.querySelector<HTMLElement>('[data-people]'); if (!root) return;
  const links = [...root.querySelectorAll<HTMLAnchorElement>('[data-person]')];
  const faces = [...root.querySelectorAll<HTMLElement>('[data-face]')];
  const q = (s: string) => root.querySelector<HTMLElement>(s)!;
  const show = (a: HTMLAnchorElement) => {
    if (a.classList.contains('on')) return;
    links.forEach((l) => l.classList.toggle('on', l === a));
    faces.forEach((f) => f.classList.toggle('on', f.dataset.face === a.dataset.person));
    q('[data-tname]').textContent = a.dataset.name!; q('[data-trole]').textContent = a.dataset.role!; q('[data-tbio]').textContent = a.dataset.bio!;
    if (!reduced) gsap.fromTo(q('[data-tagbox]').children, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, overwrite: true });
  };
  links[0].classList.add('on');
  links.forEach((a) => { a.addEventListener('pointerenter', () => show(a)); a.addEventListener('focus', () => show(a)); });
  /* while scrolling, the name nearest the middle of the screen is introduced */
  if (matchMedia('(min-width: 1024px)').matches) {
    let ys: number[] = [];
    ScrollTrigger.create({
      trigger: root.querySelector('.lists'), start: 'top 55%', end: 'bottom 55%',
      onRefresh: () => (ys = links.map((l) => l.getBoundingClientRect().top + scrollY)),
      onUpdate: () => {
        if (root.querySelector('a:hover[data-person]')) return;
        const y = scrollY + innerHeight * 0.55; let n = 0;
        ys.forEach((v, i) => { if (Math.abs(v - y) < Math.abs(ys[n] - y)) n = i; });
        show(links[n]);
      },
    });
  }
}

/* Chapter index, drawn as a length of the logo's rail */
export function railIndex() {
  const nav = document.querySelector<HTMLElement>('[data-rail]'); if (!nav) return;
  const ch = [...document.querySelectorAll<HTMLElement>('[data-chapter]')];
  const ol = nav.querySelector('[data-raillist]')!; const fill = nav.querySelector<HTMLElement>('[data-railfill]')!;
  const links = ch.map((c) => { const li = document.createElement('li'); const a = document.createElement('a'); a.href = '#'; a.innerHTML = '<i></i>'; const s = document.createElement('span'); s.textContent = c.dataset.chapter!; a.append(s); a.addEventListener('click', (e) => { e.preventDefault(); go(c.getBoundingClientRect().top + scrollY + 1); }); li.append(a); ol.append(li); return a; });
  let marks: [number, number][] = [], was = -1;
  const measure = () => { marks = ch.map((c) => { const r = c.getBoundingClientRect(); return [r.top + scrollY, r.height]; }); };
  const upd = () => {
    const mid = scrollY + innerHeight * 0.5; let on = 0, frac = 0;
    marks.forEach(([top, h], i) => { if (top <= mid) { on = i; frac = clamp(0, 1, (mid - top) / h); } });
    fill.style.transform = `scaleY(${(on + (on < ch.length - 1 ? frac : 0)) / (ch.length - 1)})`;
    const [top, h] = marks[ch.length - 1]; nav.style.opacity = top + h < scrollY + innerHeight * 0.6 ? '0' : '1';
    if (on === was) return; was = on;
    links.forEach((a, i) => { a.classList.toggle('on', i === on); a.classList.toggle('done', i < on); if (i === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    nav.classList.toggle('night', ch[on].dataset.tone === 'night');
  };
  ScrollTrigger.addEventListener('refresh', () => { measure(); upd(); });
  addEventListener('scroll', upd, { passive: true }); measure(); upd();
}
