// Only used by the GitHub preview, which has no PHP or database.
// It answers the cart, search and wishlist requests in the browser instead. Prices, stock and codes
// that somebody changes in the admin demo show up here too, in the same browser.
(() => {
  const shop = JSON.parse(document.getElementById('shop-data').textContent);
  const load = (key, empty) => { try { return JSON.parse(localStorage.getItem('cleanherbs-' + key)) ?? empty; } catch { return empty; } };
  const save = (key, value) => localStorage.setItem('cleanherbs-' + key, JSON.stringify(value));
  const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const round = (n) => Math.round(n * 100) / 100, free = 499, fee = 49;

  // What the shop owner changed in the admin demo, in this same browser. It starts again every day.
  const saved = load('admin', null), owner = saved?.version === shop.version && Date.now() - saved.started < 864e5 ? saved : null, changed = new Set();
  const coupons = owner?.coupons ?? shop.coupons, sizesOf = (slug) => Object.entries(shop.sizes).filter(([, size]) => size.herb === slug).map(([id, size]) => ({ id, ...size }));
  for (const p of owner?.products ?? []) {
    const herb = shop.herbs[p.slug]; if (!herb) continue;
    for (const { id, price, stock, grams } of sizesOf(p.slug)) {
      const now = p.active ? p.sizes[parseInt(grams)] : null; if (now?.price !== price || now?.stock !== stock) changed.add(p.slug);
      Object.assign(shop.sizes[id], { price: now?.price ?? price, stock: now?.stock ?? 0, gone: !now });
    }
    if (p.name !== herb.name || p.short_text !== herb.short || !p.active) changed.add(p.slug);
    const sold = sizesOf(p.slug).filter((size) => !size.gone);
    Object.assign(herb, { name: p.name, short: p.short_text, hidden: !p.active, first: (sold.find((size) => size.stock > 0) ?? sold[0])?.id ?? herb.first, price: money(Math.min(...(sold.length ? sold : sizesOf(p.slug)).map((size) => size.price))) });
  }

  function fileFor(url) {
    const { pathname, searchParams: q } = new URL(url, location.href);
    if (!pathname.endsWith('shop.php')) return null;
    return ['shop', q.get('need'), q.get('sort') === 'popular' ? '' : q.get('sort')].filter(Boolean).join('-') + '.html';
  }
  // The cart is a list, because an object would sort the packs by number instead of keeping the order they were added in
  const loadCart = () => { const list = load('cart', []); return new Map(Array.isArray(list) ? list : Object.entries(list)); }, saveCart = (wanted) => save('cart', [...wanted]);

  /** The cart, with the same sums as cart() in includes/functions.php. */
  window.previewCart = () => {
    const wanted = loadCart(), items = [], lost = [];
    for (const [id, n] of [...wanted]) {
      const size = shop.sizes[id], quantity = Math.min(n, size?.stock ?? 0);
      if (quantity < 1) { if (size) lost.push(`${shop.herbs[size.herb].name} is sold out, so it was taken out of your cart.`); wanted.delete(id); continue; }
      wanted.set(id, quantity); items.push({ id, slug: size.herb, name: shop.herbs[size.herb].name, grams: parseInt(size.grams), price: size.price, stock: size.stock, quantity });
    }
    if (lost.length) saveCart(wanted);
    const subtotal = round(items.reduce((sum, i) => sum + i.price * i.quantity, 0)), code = items.length && coupons.find((c) => c.code === load('coupon', '') && c.active && subtotal >= c.min_total);
    const discount = code ? round(Math.min(subtotal, code.kind === 'percent' ? subtotal * code.amount / 100 : code.amount)) : 0, after = round(subtotal - discount), delivery = !items.length || after >= free ? 0 : fee;
    return { items, count: items.reduce((sum, i) => sum + i.quantity, 0), subtotal, discount, coupon: code ? code.code : null, after, delivery, total: round(after + delivery), lost };
  };
  window.emptyCart = () => { saveCart([]); save('coupon', ''); };

  function cart(error, said = '') {
    const { items, count, subtotal: sum, discount: off, coupon: code, after, delivery, total, lost } = previewCart(), lines = items.map((i) => ({ ...shop.herbs[i.slug], ...i, herb: i.slug, grams: i.grams + ' g', n: i.quantity }));
    error ??= lost[0];
    const form = (inside, css = '') => `<form action="api/cart.php" data-cart class="${css}">${inside}</form>`;
    const drawer = `<div class="drawer-head"><h2>Your cart</h2><button type="button" class="close" data-close aria-label="Close cart">&times;</button></div>` + (lines.length ? `
      <div class="free-bar"><p>${after < free ? `Add ${money(free - after)} more for free delivery.` : 'You have free delivery.'}</p><div class="bar"><span style="width:${Math.min(100, after / free * 100)}%"></span></div></div>
      <ul class="lines">${lines.map((l) => `<li style="${l.colours}"><a href="herb-${l.herb}.html"><img src="${l.image}" alt="" width="96" height="96"></a><div><a class="line-name" href="herb-${l.herb}.html">${l.name}</a><span class="soft">${l.grams}</span>
        ${form(`<input type="hidden" name="do" value="set"><input type="hidden" name="size" value="${l.id}"><button name="quantity" value="${l.n - 1}" aria-label="One less ${l.name}">&minus;</button><span>${l.n}</span><button name="quantity" value="${l.n + 1}" aria-label="One more ${l.name}"${l.n >= Math.min(20, l.stock) ? ' disabled' : ''}>+</button>`, 'stepper')}</div><span class="line-price">${money(l.price * l.n)}</span></li>`).join('')}</ul>
      ${form(off ? `<input type="hidden" name="do" value="coupon"><input type="hidden" name="code" value=""><p>Code <b>${code}</b> is on.</p><button class="text">Remove</button>` : '<input type="hidden" name="do" value="coupon"><input name="code" aria-label="Discount code" placeholder="Discount code" maxlength="30" autocomplete="off"><button class="text">Apply</button>', 'coupon')}
      <dl class="totals"><div><dt>Items</dt><dd>${money(sum)}</dd></div>${off ? `<div><dt>Discount</dt><dd>-${money(off)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${delivery ? money(delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(total)}</dd></div></dl>
      <a class="button wide" href="checkout.html">Checkout</a>` : '<div class="empty"><p>Your cart is empty.</p><a class="button" href="shop.html">See all herbs</a></div>');
    return { error, said, count, drawer };
  }
  function change(data) {
    const wanted = loadCart(), what = data.get('do'), id = data.get('size'); let error;
    const add = (id, n) => { // the same answers as cart_add() in includes/functions.php
      const size = shop.sizes[id]; if (!size || size.gone) return 'That product is no longer available.';
      const { name } = shop.herbs[size.herb]; if (size.stock < 1) return `${name} ${size.grams} is sold out.`;
      const before = wanted.get(id) ?? 0, now = Math.min(before + Math.max(1, n || 1), 20, size.stock); wanted.set(id, now);
      return now === before ? `You already have the most we can send of ${name}.` : undefined;
    };
    if (what === 'add') error = add(id, Number(data.get('quantity')));
    if (what === 'set' && wanted.has(id)) { const n = Math.min(20, Number(data.get('quantity'))); n < 1 ? wanted.delete(id) : wanted.set(id, n); }
    if (what === 'bundle') for (const small of shop.sets[data.get('set')].map((slug) => sizesOf(slug).find((size) => size.grams === '100 g').id).sort((a, b) => a - b)) error = add(small, 1) ?? error;
    const added = [];
    if (what === 'again') { // everything from an earlier order, at today's prices
      const now = load('admin', null), order = now?.orders.find((o) => o.number === data.get('number')), problems = [];
      for (const item of order?.items ?? []) {
        const slug = now.products.find((p) => p.id === item.product)?.slug, size = shop.herbs[slug] && sizesOf(slug).find((s) => parseInt(s.grams) === item.grams);
        const problem = size ? add(size.id, item.quantity) : item.name + ' is no longer in the shop.'; if (problem) problems.push(problem); else added.push({ price: item.price, quantity: item.quantity });
      }
      error = order ? problems.join(' ') || undefined : 'That order is not here.';
    }
    saveCart(wanted);
    if (what === 'coupon') {
      const code = String(data.get('code')).trim().toUpperCase(), known = coupons.find((c) => c.code === code && c.active); save('coupon', '');
      if (code && !known) error = 'That code does not work.';
      else if (code && previewCart().subtotal < known.min_total) error = `This code needs ${money(known.min_total)} or more in your cart.`;
      else save('coupon', code);
    }
    setTimeout(() => dispatchEvent(new Event('cartchange')));
    return { ...cart(error), added };
  }

  const delivery = async (pin) => { const { deliveryTo, deliveryWords } = await import('./admin/demo.js'), found = deliveryTo(pin, Date.now()); return typeof found === 'string' ? { error: found } : { text: deliveryWords(found), state: found.states.length === 1 ? found.states[0] : '' }; };
  const realFetch = window.fetch;
  window.fetch = async (url, options = {}) => {
    const { pathname, searchParams } = new URL(url, location.href);
    const reply = (data) => new Response(JSON.stringify(data));
    if (pathname.endsWith('api/cart.php')) return reply(options.body ? change(options.body) : cart());
    if (pathname.endsWith('api/wishlist.php')) { const list = load('wishes', []), id = options.body.get('product'), saved = list.includes(id); save('wishes', saved ? list.filter((x) => x !== id) : [...list, id]); return reply({ saved: !saved }); }
    if (pathname.endsWith('api/pincode.php')) { const pin = String(options.body.get('pin')).replace(/\D/g, ''), answer = await delivery(pin); if (!answer.error) save('pin', pin); return reply(answer); }
    if (pathname.endsWith('api/search.php')) {
      const q = searchParams.get('q').toLowerCase();
      return reply({ results: Object.entries(shop.herbs).filter(([, h]) => !h.hidden && (h.name + h.hindi + h.text).toLowerCase().includes(q)).slice(0, 6).map(([slug, h]) => ({ name: h.name, hindi: h.hindi, price: h.price, image: h.image, url: `herb-${slug}.html`, field: 'none' })) });
    }
    return realFetch(fileFor(url) ?? url, options);
  };
  const push = history.pushState.bind(history);
  history.pushState = (state, title, url) => push(state, title, fileFor(url) ?? url);

  const answers = new URLSearchParams(location.search);
  if (/finder(\.html)?$/.test(location.pathname) && answers.has('for')) location.replace(['finder', answers.get('for'), answers.get('how'), answers.get('time')].join('-') + '.html');
  /** Shows the owner's changes on this page: prices, stock, names and hidden herbs. */
  function showChanges() {
    const all = (selector, run) => document.querySelectorAll(selector).forEach(run), least = (slug) => Math.min(...sizesOf(slug).filter((size) => !size.gone).map((size) => size.price));
    for (const slug of changed) {
      const herb = shop.herbs[slug], sizes = sizesOf(slug), left = sizes.some((size) => size.stock > 0);
      all(`.chip[data-slug="${slug}"]`, (chip) => {
        if (herb.hidden) return chip.remove();
        chip.querySelector('.chip-name').textContent = herb.name; chip.querySelector('.chip-short').textContent = herb.short; chip.querySelector('.chip-price').textContent = left ? 'From ' + herb.price : 'Sold out';
        if (left) chip.querySelector('[name=size]')?.setAttribute('value', herb.first); else chip.querySelector('form')?.remove();
      });
      all(`[data-url="herb-${slug}.html"]`, (swatch) => { swatch.dataset.price = 'From ' + herb.price; if (swatch.getAttribute('aria-pressed') === 'true') document.querySelector('[data-hero-price]').textContent = swatch.dataset.price; });
      if (!location.pathname.includes(`herb-${slug}`)) continue;
      document.querySelector('.pd h1').textContent = herb.name; const buy = document.querySelector('.pd-buy'); if (!buy) continue;
      if (!left) { buy.outerHTML = '<p class="pd-stock">Sold out for now. Save it to your wishlist and check back soon.</p>'; continue; }
      for (const { id, price, stock, gone } of sizes) {
        const input = buy.querySelector(`[name=size][value="${id}"]`); if (gone) { input.closest('label').remove(); continue; }
        input.dataset.price = money(price); input.dataset.stock = stock; input.disabled = stock < 1; input.closest('label').querySelector('small').textContent = stock < 1 ? 'Sold out' : money(price);
      }
      if (buy.querySelector('[name=size]:checked:disabled') || !buy.querySelector('[name=size]:checked')) buy.querySelector('[name=size]:enabled').checked = true;
      buy.dispatchEvent(new Event('change'));
    }
    all('form [name=set]', ({ form, value }) => { const herbs = shop.sets[value], button = form.querySelector('button'); if (herbs.some((slug) => changed.has(slug)) && herbs.every((slug) => !shop.herbs[slug].hidden)) button.textContent = button.textContent.replace(/₹[\d,.]+/, money(herbs.reduce((sum, slug) => sum + least(slug), 0))); });
  }

  addEventListener('DOMContentLoaded', () => {
    if (changed.size) showChanges();
    const near = document.querySelector('[data-pin]'), pin = load('pin', ''); // the PIN code they checked before
    if (near && pin) { near.elements.pin.value = pin; delivery(pin).then(({ text }) => { if (text) near.querySelector('.pin-answer').textContent = text; }); }
    const count = cart().count, badge = document.querySelector('[data-count]');
    badge.textContent = count; badge.hidden = count === 0;
    const wish = document.querySelector('[data-wish]');
    if (wish && load('wishes', []).includes(wish.elements.product.value)) { wish.querySelector('.heart').setAttribute('aria-pressed', 'true'); wish.querySelector('span').textContent = 'Saved'; }
    document.querySelector('#search form')?.addEventListener('submit', (event) => event.preventDefault());
  });
})();
