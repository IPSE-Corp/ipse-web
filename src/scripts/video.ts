/* One dialog for every video. Nothing is requested from YouTube until someone presses play. */
if (!document.querySelector('[data-vdialog]')) {
  const d = document.createElement('dialog'); d.dataset.vdialog = ''; d.className = 'vdialog';
  d.innerHTML = '<div class="vf"></div><div class="vb"><b></b><button type="button">Close</button></div>';
  document.body.append(d);
  const css = document.createElement('style');
  css.textContent = `.vdialog{border:0;padding:0;margin:auto;width:min(1180px,94vw);max-width:none;background:var(--ink);color:#fff;border-radius:18px;overflow:hidden}.vdialog::backdrop{background:rgb(7 15 20/.8);backdrop-filter:blur(12px)}.vf{aspect-ratio:16/9;background:#000}.vf iframe{width:100%;height:100%;border:0;display:block}.vb{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:12px 12px 12px 22px}.vb button{min-height:44px;padding:0 20px;border-radius:99px;background:#fff;color:var(--ink);font-weight:600}`;
  document.head.append(css);
  const f = d.querySelector('.vf')!, lenis = () => (window as any).__lenis;
  const close = () => d.close();
  d.querySelector('button')!.addEventListener('click', close);
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  d.addEventListener('close', () => { f.innerHTML = ''; lenis()?.start(); });
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-video]'); if (!b) return;
    const i = document.createElement('iframe'); i.src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0`; i.title = b.dataset.title!; i.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; i.allowFullscreen = true; i.referrerPolicy = 'strict-origin-when-cross-origin';
    f.replaceChildren(i); d.querySelector('b')!.textContent = b.dataset.title!; lenis()?.stop(); d.showModal();
  });
}
