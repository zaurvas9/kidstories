// Каталог: главная и каталог живут на одной странице, что показать, решает адрес после #.
// Пример: #katalog?razdel=odezhda&vozrast=1-3
(() => {
const goods = JSON.parse(document.getElementById('tovary').textContent), $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const home = $('#glavnaya'), shop = $('#katalog'), form = $('.otbor'), cards = all('[data-tovar]'), title = document.title;
let saved = 0, byLink = false;
const query = () => new URLSearchParams(location.hash.split('?')[1] || ''), inside = () => location.hash.startsWith('#katalog');
const range = v => { const [a, b] = v.split('-'); return [+a, b ? +b : Infinity]; };
const slovo = n => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? 'товар' : d > 1 && d < 5 && (h < 12 || h > 14) ? 'товара' : 'товаров'; };

function filter() {
  const q = query(), r = q.get('razdel') || '', age = q.get('vozrast') || '', price = q.get('cena') || '';
  const list = Object.entries(goods).filter(([, g]) => !r || g.r === r), sizes = r ? [...new Set(list.flatMap(([, g]) => g.s || []))].sort((a, b) => a - b) : [];
  const size = sizes.includes(+q.get('razmer')) ? q.get('razmer') : '';
  form.razmer.innerHTML = '<option value="">Любой</option>' + sizes.map(s => `<option>${s}</option>`).join('');
  $('[data-pole=razmer]').hidden = !sizes.length;
  Object.entries({ razdel: r, vozrast: age, cena: price, razmer: size }).forEach(([k, v]) => { form[k].value = v; });
  const ok = new Set(list.filter(([, g]) => {
    if (age) { const [a, b] = range(age); if (g.a[0] >= b || g.a[1] <= a) return false; }
    if (price) { const [a, b] = range(price); if (g.price < a || g.price >= b) return false; }
    return !size || g.s?.includes(+size);
  }).map(([i]) => i));
  cards.forEach(c => { c.hidden = !ok.has(c.dataset.tovar); });
  all('[data-zag]').forEach(h => { h.hidden = h.dataset.zag !== r; });
  all('.nav a').forEach(a => { a.hash === '#' + r ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  $('.naydeno span').textContent = ok.size ? `${ok.size} ${slovo(ok.size)}` : '';
  $('.naydeno .sbros').hidden = !(age || price || size) || !ok.size;
  $('.nichego').hidden = !!ok.size;
  document.title = form.razdel.selectedOptions[0].textContent + ", Kid'stories";
}
function view() {
  const was = !shop.hidden, now = inside();
  if (now) {
    if (!was) { saved = scrollY; history.scrollRestoration = 'manual'; home.hidden = true; shop.hidden = false; }
    filter(); if (!was || byLink) scrollTo({ top: 0, behavior: 'instant' });
  } else if (was) {
    shop.hidden = true; home.hidden = false; document.title = title;
    all('.nav a').forEach(a => a.removeAttribute('aria-current'));
    const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    // по ссылке идём туда, куда она ведёт, по кнопке «Назад» туда, где остановились
    scrollTo({ top: byLink ? (to ? to.getBoundingClientRect().top + scrollY : 0) : saved, behavior: 'instant' });
  }
  byLink = false;
}
function go(o) {
  const q = query(); Object.entries(o).forEach(([k, v]) => v ? q.set(k, v) : q.delete(k));
  if ('razdel' in o) q.delete('razmer');
  history.replaceState(null, '', '#katalog' + (String(q) && '?' + q)); filter();
}
form.addEventListener('change', e => go({ [e.target.name]: e.target.value }));
form.addEventListener('submit', e => e.preventDefault());
document.addEventListener('click', e => {
  if (e.target.closest('.sbros')) { go({ vozrast: '', cena: '', razmer: '' }); form.razdel.focus({ preventScroll: true }); return; }
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  byLink = a.hash !== location.hash;
  // в каталоге ярлычки меню переключают раздел, возраст и цена остаются
  if (a.closest('.nav') && inside()) { e.preventDefault(); byLink = false; go({ razdel: a.hash.slice(1) }); scrollTo({ top: 0, behavior: 'instant' }); }
});
addEventListener('hashchange', view); view();
})();
