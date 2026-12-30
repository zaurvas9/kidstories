// Корзина и окошко товара. В макете заказ никуда не уходит. Ключ в корзине: товар|размер
(() => {
const goods = JSON.parse(document.getElementById('tovary').textContent), KEY = 'kidstories-korzina';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const box = $('.korzina'), btn = $('.k-btn'), msg = $('.k-msg'), dlg = $('.tovar');
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽', calm = matchMedia('(prefers-reduced-motion: reduce)');
const parts = k => { const [i, size] = k.split('|'); return { i, size, g: goods[i] }; };
let cart = new Map(), opened = null, size = '';
try { cart = new Map(JSON.parse(localStorage.getItem(KEY) || '[]').filter(([k, n]) => goods[k.split('|')[0]] && n > 0)); } catch {}
const count = i => [...cart].reduce((s, [k, n]) => s + (parts(k).i === i ? n : 0), 0);
// фото берём из страницы: в версии одним файлом оно лежит прямо в ней
const src = {};
all('img[src]').forEach(e => { const m = [...e.closest('.kart,.okno')?.querySelectorAll('[data-open]') || []][0]; if (m) src[m.dataset.open] ??= e.src; });
all('img[data-foto]').forEach(e => { e.src = src[e.dataset.foto] ??= `foto/${e.dataset.foto}.webp`; });

const shag = (k, n) => `<div class="shag"><button data-put="${k}" data-n="-1" aria-label="Убрать одну штуку">−</button><b>${n}</b><button data-put="${k}" data-n="1" aria-label="Добавить ещё одну">+</button></div>`;
function kupit(i, inDialog) {
  const g = goods[i];
  if (g.s && !inDialog) return `<button class="v-korz" data-open="${i}">${count(i) ? `В корзине: ${count(i)}` : 'Выбрать размер'}</button>`;
  const k = i + (g.s ? '|' + size : '|'), n = cart.get(k);
  return n ? shag(k, n) : `<button class="v-korz" data-add="${i}">В корзину</button>`;
}
function draw() {
  const holder = document.activeElement?.closest?.('[data-kupit]');
  all('[data-kupit]').forEach(e => { const h = kupit(e.dataset.kupit, dlg.contains(e)); if (e.last !== h) e.innerHTML = e.last = h; });
  if (holder && !holder.contains(document.activeElement)) (holder.querySelector('[data-n="1"]') || holder.querySelector('button')).focus({ preventScroll: true });
  btn.querySelector('b').textContent = [...cart.values()].reduce((s, n) => s + n, 0);
  $('.k-list').innerHTML = [...cart].map(([k, n]) => { const { i, size: z, g } = parts(k); return `<li><img src="${src[i]}" alt=""><span>${g.name}<small>${z ? (g.sn === 'Размер' ? 'размер ' : 'рост ') + z + ', ' : ''}${rub(g.price)}</small></span>${shag(k, n)}</li>`; }).join('')
    || '<li class="k-empty">Пока пусто. Нажмите «В корзину» у любого товара.</li>';
  $('.k-sum').textContent = cart.size ? 'Итого ' + rub([...cart].reduce((s, [k, n]) => s + parts(k).g.price * n, 0)) : '';
  $('.k-send').disabled = !cart.size;
  msg.hidden = true;
  const link = $('.t-korz'); if (link) link.style.visibility = count(opened) ? 'visible' : 'hidden'; // место под неё есть всегда, окошко не прыгает
}
function put(k, d) {
  const n = (cart.get(k) || 0) + d; n > 0 ? cart.set(k, n) : cart.delete(k);
  try { localStorage.setItem(KEY, JSON.stringify([...cart])); } catch {}
  draw();
}
function toggle(open) {
  if (open && dlg.open) dlg.close();
  box.toggleAttribute('data-open', open); box.inert = !open; btn.setAttribute('aria-expanded', open);
  (open ? $('.k-close') : btn).focus({ preventScroll: true });
}
function hop() { btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop'); }
// фото товара само прыгает в корзину
function fly(img) {
  if (calm.matches || !img) return hop();
  const a = img.getBoundingClientRect(), b = btn.getBoundingClientRect(), t = new Image();
  t.src = img.src; t.alt = ''; t.className = 'k-gruz'; document.body.append(t);
  const x = a.left + a.width / 2 - 34, y = a.top + a.height / 2 - 40, X = b.left + b.width / 2 - 34, Y = b.top + b.height / 2 - 40;
  t.animate([{ transform: `translate(${x}px,${y}px) scale(1.5)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 10}px) rotate(12deg)`, offset: .55 }, { transform: `translate(${X}px,${Y}px) scale(.3)` }], { duration: 700, easing: 'ease-in-out' }).onfinish = () => { t.remove(); hop(); };
}
const let_ = n => n === 1.5 ? '1,5' : n;
function show(i) {
  const g = goods[i], fig = $(`[data-tovar="${i}"] .fig`).cloneNode(true); opened = i; size = '';
  const one = [...cart.keys()].filter(k => parts(k).i === i); if (g.s && one.length === 1) size = parts(one[0]).size;
  $('.t-foto').replaceChildren(fig, Object.assign(new Image(), { src: src[i], alt: g.name }));
  $('.t-txt').innerHTML = `<h2 id="t-name">${g.name}</h2><p class="t-cena">${rub(g.price)}</p><p>${g.t}</p>
<p>Возраст: ${g.a[0] ? `${let_(g.a[0])}–${let_(g.a[1])} лет` : `с рождения до ${let_(g.a[1])} лет`}</p>
${g.s ? `<fieldset><legend>${g.sn}</legend><div>${g.s.map(z => `<label><input type="radio" name="razmer-tovara" value="${z}"${String(z) === size ? ' checked' : ''}><span>${z}</span></label>`).join('')}</div><p class="t-oshibka" role="alert"></p></fieldset>` : ''}
<div class="t-niz"><div class="kupit" data-kupit="${i}"></div><button class="t-korz">Открыть корзину</button></div>
<p class="t-note">Макет: цена, размеры и описание примерные.</p>`;
  draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
function add(i, from) {
  if (goods[i].s && !size) { $('.t-oshibka').textContent = goods[i].sn === 'Размер' ? 'Сначала выберите размер' : 'Сначала выберите рост ребёнка'; $('.tovar input').focus(); return; }
  put(i + '|' + (goods[i].s ? size : ''), 1);
  dlg.open ? hop() : fly(from.closest('.kart,.okno')?.querySelector('img'));
}
document.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const open = e.target.closest('[data-open]:not(.korzina)'); if (open) return show(open.dataset.open);
  const t = e.target.closest('button');
  if (!t) { if (box.hasAttribute('data-open') && !e.target.closest('.korzina')) toggle(false); return; }
  if (t.dataset.add) add(t.dataset.add, t);
  else if (t.dataset.put) {
    const { put: k, n } = t.dataset, inBox = box.contains(t); put(k, +n);
    if (inBox) ($(`.korzina [data-put="${k}"][data-n="${n}"]`) || $('.k-close')).focus();
  } else if (t === btn) toggle(!box.hasAttribute('data-open'));
  else if (t.matches('.k-close')) toggle(false);
  else if (t.matches('.t-close')) dlg.close();
  else if (t.matches('.t-korz')) toggle(true);
  else if (t.matches('.k-send')) {
    msg.textContent = 'Здравствуйте! Хочу заказать:\n' + [...cart].map(([k, n]) => { const { size: z, g } = parts(k); return `${g.name}${z ? (g.sn === 'Размер' ? ', размер ' : ', рост ') + z : ''}, ${n} шт.`; }).join('\n') + '\n' + $('.k-sum').textContent;
    msg.hidden = false; msg.scrollIntoView({ block: 'nearest' });
  }
});
dlg.addEventListener('change', e => { size = e.target.value; $('.t-oshibka').textContent = ''; draw(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.hasAttribute('data-open')) toggle(false); });
box.inert = true; draw();
})();
