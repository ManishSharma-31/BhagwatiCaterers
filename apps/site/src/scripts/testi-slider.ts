// Sliding cards: arrows, dots, swipe, and a gentle auto-slide that stops on hover/focus/touch or if the visitor prefers less motion.
export function initSlider(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.testi-track')!;
  const cards = Array.from(track.children) as HTMLElement[];
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('.testi-dot'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false, timer = 0;
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth);
  const index = () => Math.round(track.scrollLeft / step());
  const go = (i: number) => track.scrollTo({ left: i * step(), behavior: reduce ? 'auto' : 'smooth' });
  const maxIdx = () => Math.max(0, Math.round((track.scrollWidth - track.clientWidth) / step()));
  const next = (d: number) => { const m = maxIdx(); let i = index() + d; if (i > m) i = 0; if (i < 0) i = m; go(i); };
  const mark = () => { const i = Math.min(index(), dots.length - 1); dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i))); };
  root.querySelectorAll<HTMLButtonElement>('.testi-btn').forEach((b) => b.addEventListener('click', () => next(Number(b.dataset.dir))));
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.i))));
  track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); next(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); next(-1); } });
  if (!reduce && cards.length > 1) {
    let hold = 0;
    const stop = () => { paused = true; };
    const resume = () => { paused = false; };
    // Mouse or keyboard: pause until they leave. Touch: pause for 10 seconds, then carry on.
    ['mouseenter', 'focusin'].forEach((ev) => root.addEventListener(ev, stop, { passive: true }));
    ['mouseleave', 'focusout'].forEach((ev) => root.addEventListener(ev, resume));
    root.addEventListener('touchstart', () => { stop(); clearTimeout(hold); hold = window.setTimeout(resume, 10000); }, { passive: true });
    timer = window.setInterval(() => { if (!paused && !document.hidden) next(1); }, 4500);
    addEventListener('pagehide', () => clearInterval(timer));
  }
  mark();
}
