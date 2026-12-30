// Корзина: список, счётчик и готовое сообщение магазину. В макете заказ никуда не уходит
(() => {
const goods = JSON.parse(document.getElementById('tovary').textContent), cart = new Map();
const $ = s => document.querySelector(s), box = $('.korzina'), btn = $('.k-btn'), msg = $('.k-msg');
const rub = n => n.toLocaleString('ru-RU') + ' ₽', photo = i => $(`img[data-i="${i}"]`);
const total = () => [...cart].reduce((s, [i, n]) => s + goods[i].price * n, 0);
function draw() {
  btn.querySelector('b').textContent = [...cart.values()].reduce((s, n) => s + n, 0);
  $('.k-list').innerHTML = [...cart].map(([i, n]) => `<li><img src="${photo(i).src}" alt=""><span>${goods[i].name}<small>${rub(goods[i].price)}</small></span>
<button data-put="${i}" data-n="-1" aria-label="Убрать одну штуку: ${goods[i].name}">−</button><b>${n}</b><button data-put="${i}" data-n="1" aria-label="Добавить ещё одну штуку: ${goods[i].name}">+</button></li>`).join('')
    || '<li class="k-empty">Пока пусто. Нажмите плюс у любого товара.</li>';
  $('.k-sum').textContent = cart.size ? 'Итого ' + rub(total()) : '';
  $('.k-send').disabled = !cart.size;
  msg.hidden = true;
}
function put(i, d) { const n = (cart.get(i) || 0) + d; n > 0 ? cart.set(i, n) : cart.delete(i); draw(); }
function toggle(open) {
  box.toggleAttribute('data-open', open); box.inert = !open; btn.setAttribute('aria-expanded', open);
  (open ? $('.k-close') : btn).focus({ preventScroll: true });
}
// фото товара само прыгает в корзину
function add(i) {
  const a = photo(i).getBoundingClientRect(), b = btn.getBoundingClientRect();
  put(i, 1);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t = new Image(); t.src = photo(i).src; t.alt = ''; t.className = 'k-gruz'; document.body.append(t);
  const x = a.left + a.width / 2 - 34, y = a.top + a.height / 2 - 40, X = b.left + b.width / 2 - 34, Y = b.top + b.height / 2 - 40;
  t.animate([{ transform: `translate(${x}px,${y}px) scale(1.5)` }, { transform: `translate(${(x + X) / 2}px,${Math.min(y, Y) - 10}px) rotate(12deg)`, offset: .55 }, { transform: `translate(${X}px,${Y}px) scale(.3)` }], { duration: 700, easing: 'ease-in-out' })
    .onfinish = () => { t.remove(); btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop'); };
}
document.addEventListener('click', e => {
  const t = e.target.closest('button');
  if (!t) { if (box.hasAttribute('data-open') && !e.target.closest('.korzina')) toggle(false); return; }
  if (t.dataset.add) add(t.dataset.add);
  else if (t.dataset.put) {
    const { put: i, n } = t.dataset; put(i, +n);
    ($(`[data-put="${i}"][data-n="${n}"]`) || $('.k-close')).focus();
  } else if (t === btn) toggle(!box.hasAttribute('data-open'));
  else if (t.matches('.k-close')) toggle(false);
  else if (t.matches('.k-send')) {
    msg.textContent = 'Здравствуйте! Хочу заказать:\n' + [...cart].map(([i, n]) => `${goods[i].name}, ${n} шт.`).join('\n') + `\nИтого ${rub(total())}`;
    msg.hidden = false;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.hasAttribute('data-open')) toggle(false); });
box.inert = true; draw();
})();
