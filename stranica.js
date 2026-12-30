// Страница: товары покачиваются от прокрутки и оживают, когда показались на экране
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const all = s => [...document.querySelectorAll(s)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .3 });
all('[data-in]').forEach(e => seen.observe(e));
// рисунки вне экрана не двигаются и не тратят батарею
const live = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('pauza', !e.isIntersecting)));
all('[data-live]').forEach(e => live.observe(e));
// ярлычок раздела, который сейчас на экране, свисает ниже
// листаем вниз: меню уезжает, чуть потянули вверх: возвращается
const nav = document.querySelector('.nav');
let mark = scrollY;
addEventListener('scroll', () => {
  const y = clamp(scrollY, 0, root.scrollHeight - innerHeight);
  if (Math.abs(y - mark) < 8) return;
  nav.classList.toggle('ushlo', y > mark && y > 120); mark = y;
}, { passive: true });
const tabs = new Map(all('.nav a').map(a => [a.hash.slice(1), a]));
const here = new IntersectionObserver(l => document.getElementById('katalog').hidden && l.forEach(e => { const a = tabs.get(e.target.id); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -54% 0px' });
all('main > section').forEach(e => here.observe(e));
if (calm) { root.classList.add('calm'); return; }

// --v скорость прокрутки от -1 до 1, --p путь блока через экран от 0 до 1. Считаем только во время прокрутки
const blocks = all('[data-p]');
let speed = 0, last = scrollY, past = 0, shown = '0', run = false;
function frame(now) {
  const dt = clamp((now - past) / 1000, .001, .034); past = now;
  const v = (scrollY - last) / dt / 60; last = scrollY;
  speed = v + (speed - v) * Math.exp(-12 * dt);
  const s = Math.abs(speed) < .2 ? '0' : clamp(speed / 40, -1, 1).toFixed(2);
  if (s !== shown) root.style.setProperty('--v', shown = s);
  for (const e of blocks) { const b = e.getBoundingClientRect(); e.style.setProperty('--p', clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1).toFixed(3)); }
  run = s !== '0' || v !== 0;
  if (run) requestAnimationFrame(frame);
}
const go = () => { if (!run) { run = true; past = performance.now() - 16; requestAnimationFrame(frame); } };
addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); go();
})();
