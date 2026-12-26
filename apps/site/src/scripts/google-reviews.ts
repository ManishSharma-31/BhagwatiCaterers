// Fills the Google reviews section on the home page from /api/reviews (see api/reviews.js).
// Text is always added as text, never as HTML, because reviews are written by strangers.
import { initSlider } from './testi-slider';

interface Review { rating: number; text: string; lang: string; when: string; name: string; profile: string; photo: string; url: string; report: string }
interface Payload { rating: number | null; count: number; allUrl: string; writeUrl: string; reviews: Review[] }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};
const link = (href: string, text: string) => {
  const a = el('a', '', text);
  a.href = href; a.target = '_blank'; a.rel = 'noopener';
  return a;
};

function card(r: Review, d: DOMStringMap) {
  const f = el('figure', 'testi-card');
  const top = el('div');
  const n = Math.max(0, Math.min(5, Math.round(r.rating)));
  const stars = el('div', 'testi-stars', '★'.repeat(n));
  stars.setAttribute('role', 'img');
  stars.setAttribute('aria-label', `${n} / 5 ${d.stars}`);
  stars.append(el('span', 'off', '★'.repeat(5 - n)));
  top.append(stars);
  if (r.text) {
    const q = el('blockquote');
    if (r.lang) q.lang = r.lang;
    q.append(el('p', 'g-text', r.text));
    top.append(q);
  }
  const cap = el('figcaption');
  if (r.photo) {
    const img = el('img', 'testi-av');
    img.src = r.photo; img.alt = ''; img.width = 56; img.height = 56; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
    cap.append(img);
  }
  const who = el('div');
  const name = el('strong');
  name.append(r.profile ? link(r.profile, r.name) : r.name);
  who.append(name, el('div', 'testi-about', r.when));
  const acts = el('div', 'g-acts');
  if (r.url) acts.append(link(r.url, d.view!));
  if (r.report) acts.append(link(r.report, d.report!));
  who.append(acts);
  cap.append(who);
  f.append(top, cap);
  return f;
}

export function initGoogleReviews() {
  const root = document.querySelector<HTMLElement>('.testi[data-google]');
  if (!root) return;
  const d = root.dataset;
  const part = (k: string) => root.querySelector<HTMLElement>(`[data-g="${k}"]`)!;

  const load = async () => {
    let p: Payload;
    try {
      const r = await fetch(`/api/reviews?lang=${d.lang}`);
      if (!r.ok) return;
      p = await r.json();
    } catch { return; }
    if (!p.reviews?.length) return;
    part('rating').textContent = p.rating ? p.rating.toFixed(1) : '';
    part('count').textContent = d.count!.replace('{n}', String(p.count));
    for (const [k, url] of [['write', p.writeUrl], ['all', p.allUrl]] as const) {
      const a = part(k) as HTMLAnchorElement;
      if (url) a.href = url; else a.remove();
    }
    root.querySelector('.testi-track')!.append(...p.reviews.map((r) => card(r, d)));
    root.querySelector('.testi-dots')!.append(...p.reviews.map((_, i) => {
      const b = el('button', 'testi-dot');
      b.type = 'button'; b.dataset.i = String(i); b.setAttribute('aria-label', `${d.goto} ${i + 1}`);
      return b;
    }));
    if (p.reviews.length < 2) root.querySelectorAll<HTMLElement>('.testi-arrows, .testi-dots').forEach((e) => { e.hidden = true; });
    root.hidden = false;
    initSlider(root);
  };

  // Each load uses the Google quota, so ask only when the visitor gets near the section.
  const near = root.previousElementSibling;
  if (!near || !('IntersectionObserver' in window)) { void load(); return; }
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); void load(); } }, { rootMargin: '300px' });
  io.observe(near);
}
