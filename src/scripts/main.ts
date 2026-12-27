import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis, reduced, scrub } from './scroll';

/* header -------------------------------------------------------------- */
const hd = document.querySelector<HTMLElement>('[data-header]')!;
const tabs = [...hd.querySelectorAll<HTMLButtonElement>('[data-menu]')];
const sheets = [...hd.querySelectorAll<HTMLElement>('[data-sheet]')];
let open = -1;
let timer = 0;
const setMenu = (i: number) => {
  open = i;
  tabs.forEach((t, k) => t.setAttribute('aria-expanded', String(k === i)));
  sheets.forEach((s, k) => (s.hidden = k !== i));
  hd.toggleAttribute('data-open', i >= 0);
};
const hover = matchMedia('(hover: hover)').matches;
tabs.forEach((t, i) => {
  t.addEventListener('click', () => setMenu(open === i && !hover ? -1 : i));
  if (hover) t.addEventListener('pointerenter', () => { clearTimeout(timer); timer = window.setTimeout(() => setMenu(i), open >= 0 ? 0 : 90); });
});
hd.addEventListener('pointerleave', () => { clearTimeout(timer); timer = window.setTimeout(() => setMenu(-1), 220); });
hd.addEventListener('pointerenter', () => { if (open >= 0) clearTimeout(timer); });
hd.addEventListener('focusout', (e) => { if (open >= 0 && e.relatedTarget && !hd.contains(e.relatedTarget as Node)) setMenu(-1); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (open >= 0) { const t = tabs[open]; setMenu(-1); t.focus(); }
  if (!mobile.hidden) toggleMobile(false);
});
document.addEventListener('pointerdown', (e) => { if (open >= 0 && !hd.contains(e.target as Node)) setMenu(-1); });

const burger = hd.querySelector<HTMLButtonElement>('[data-burger]')!;
const mobile = hd.querySelector<HTMLElement>('[data-mobile]')!;
let toneBeforeMenu = '';
function toggleMobile(v: boolean) {
  mobile.hidden = !v;
  burger.setAttribute('aria-expanded', String(v));
  if (v) { toneBeforeMenu = hd.dataset.tone!; hd.dataset.tone = 'night'; lenis?.stop(); document.documentElement.style.overflow = 'hidden'; }
  else { hd.dataset.tone = toneBeforeMenu || hd.dataset.tone; lenis?.start(); document.documentElement.style.overflow = ''; onScroll(); }
}
burger.addEventListener('click', () => toggleMobile(mobile.hidden));

/* the header takes the tone of whatever is beneath it */
const toned = [...document.querySelectorAll<HTMLElement>('[data-tone-section]')];
let zones: { top: number; bottom: number; tone: string }[] = [];
const measure = () => { zones = toned.map((s) => { const r = s.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, tone: s.dataset.tone! }; }); };
function onScroll() {
  hd.toggleAttribute('data-stuck', scrollY > 24);
  if (!mobile.hidden) return;
  let tone = document.body.dataset.tone!;
  const line = scrollY + 48;
  for (const z of zones) if (z.top <= line && z.bottom > line) tone = z.tone;
  if (hd.dataset.tone !== tone) hd.dataset.tone = tone;
}
addEventListener('scroll', onScroll, { passive: true });
ScrollTrigger.addEventListener('refresh', () => { measure(); onScroll(); });
measure();
onScroll();

/* ambient light: glass highlights follow the pointer ------------------- */
if (hover && !reduced) {
  let raf = 0;
  addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      document.querySelectorAll<HTMLElement>('.glass').forEach((g) => {
        const r = g.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        g.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`);
        g.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`);
        g.style.setProperty('--la', `${(Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI + 90}deg`);
      });
    });
  }, { passive: true });
}

/* reveals --------------------------------------------------------------- */
if (!reduced) {
  document.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
    const split = (node: Node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          n.textContent!.split(/(\s+)/).forEach((w) => {
            if (/^\s*$/.test(w)) f.append(w);
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.append(s); }
          });
          n.replaceWith(f);
        } else split(n);
      });
    };
    split(el);
    gsap.to(el.querySelectorAll('.w'), { opacity: 1, stagger: 0.5, duration: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 84%', end: 'bottom 50%', scrub } });
  });

  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' }),
  });

  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const d = parseFloat(el.dataset.parallax || '12');
    gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub } });
  });
}

/* language: the same on-demand translation the previous site offered ---- */
document.querySelectorAll<HTMLSelectElement>('[data-lang]').forEach((s) =>
  s.addEventListener('change', () => { if (s.value !== 'en') location.href = `https://translate.google.com/translate?sl=en&tl=${s.value}&u=${encodeURIComponent(location.href)}`; })
);
