/* The IPS market-sector board: sector tabs, split-flap rows, and a legend that
   explains whichever column is under the pointer or in focus. */
export function select(board: HTMLElement, id: string, focus = false) {
  const tab = board.querySelector<HTMLButtonElement>(`#tab-${id}`);
  if (!tab || tab.getAttribute('aria-selected') === 'true') return;
  board.querySelectorAll<HTMLButtonElement>('[role=tab]').forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  board.querySelectorAll<HTMLElement>('[data-sec]').forEach((s) => { s.hidden = s.dataset.sec !== id; });
  if (focus) tab.focus({ preventScroll: true });
}
export function lightColumn(sec: HTMLElement, i: number | null) {
  sec.querySelectorAll('.col-on').forEach((c) => c.classList.remove('col-on'));
  const foot = sec.querySelector<HTMLElement>('[data-foot]');
  if (i === null) { if (foot) foot.textContent = foot.dataset.default!; return; }
  sec.querySelectorAll(`[data-col="${i}"]`).forEach((c) => c.classList.add('col-on'));
  const h = sec.querySelector<HTMLElement>(`thead [data-col="${i}"]`);
  if (foot && h?.dataset.def) foot.textContent = `${h.textContent}: ${h.dataset.def}`;
}
let done = false;
export function boards() {
  if (done) return; done = true;
  document.querySelectorAll<HTMLElement>('[data-board]').forEach((b) => {
    const tabs = [...b.querySelectorAll<HTMLButtonElement>('[role=tab]')];
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { select(b, t.id.slice(4)); b.dispatchEvent(new CustomEvent('pick', { detail: i })); });
      t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + tabs.length) % tabs.length; select(b, tabs[n].id.slice(4), true); b.dispatchEvent(new CustomEvent('pick', { detail: n })); } });
    });
    if (b.closest('[data-walk]')) return;
    b.querySelectorAll<HTMLElement>('[data-sec]').forEach((s) => {
      s.addEventListener('pointerover', (e) => { const c = (e.target as HTMLElement).closest<HTMLElement>('[data-col]'); if (c) lightColumn(s, +c.dataset.col!); });
      s.addEventListener('pointerleave', () => lightColumn(s, null));
    });
  });
}
