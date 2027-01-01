// Only used by the GitHub preview, which has no PHP or database.
// It answers the cart, search and wishlist requests in the browser instead.
(() => {
  const shop = JSON.parse(document.getElementById('shop-data').textContent);
  const load = (key, empty) => { try { return JSON.parse(localStorage.getItem('cleanherbs-' + key)) ?? empty; } catch { return empty; } };
  const save = (key, value) => localStorage.setItem('cleanherbs-' + key, JSON.stringify(value));
  const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const coupons = { HERBS10: (sum) => sum >= 300 && sum * .1, WASHDAY: (sum) => sum >= 400 && 50 };

  function fileFor(url) {
    const { pathname, searchParams: q } = new URL(url, location.href);
    if (!pathname.endsWith('shop.php')) return null;
    return ['shop', q.get('need'), q.get('sort') === 'popular' ? '' : q.get('sort')].filter(Boolean).join('-') + '.html';
  }
  function cart(error, said = '') {
    const wanted = load('cart', {});
    const lines = Object.entries(wanted).filter(([id]) => shop.sizes[id]).map(([id, n]) => ({ ...shop.herbs[shop.sizes[id].herb], ...shop.sizes[id], id, n }));
    const sum = lines.reduce((t, l) => t + l.price * l.n, 0), code = load('coupon', ''), off = coupons[code]?.(sum) || 0;
    const after = sum - off, delivery = !lines.length || after >= 499 ? 0 : 49, count = lines.reduce((t, l) => t + l.n, 0);
    const form = (inside, css = '') => `<form action="api/cart.php" data-cart class="${css}">${inside}</form>`;
    const drawer = `<div class="drawer-head"><h2>Your cart</h2><button type="button" class="close" data-close aria-label="Close cart">&times;</button></div>` + (lines.length ? `
      <div class="free-bar"><p>${after < 499 ? `Add ${money(499 - after)} more for free delivery.` : 'You have free delivery.'}</p><div class="bar"><span style="width:${Math.min(100, after / 4.99)}%"></span></div></div>
      <ul class="lines">${lines.map((l) => `<li style="${l.colours}"><a href="herb-${l.herb}.html"><img src="${l.image}" alt="" width="96" height="96"></a><div><a class="line-name" href="herb-${l.herb}.html">${l.name}</a><span class="soft">${l.grams}</span>
        ${form(`<input type="hidden" name="do" value="set"><input type="hidden" name="size" value="${l.id}"><button name="quantity" value="${l.n - 1}" aria-label="One less ${l.name}">&minus;</button><span>${l.n}</span><button name="quantity" value="${l.n + 1}" aria-label="One more ${l.name}"${l.n >= Math.min(20, l.stock) ? ' disabled' : ''}>+</button>`, 'stepper')}</div><span class="line-price">${money(l.price * l.n)}</span></li>`).join('')}</ul>
      ${form(off ? `<input type="hidden" name="do" value="coupon"><input type="hidden" name="code" value=""><p>Code <b>${code}</b> is on.</p><button class="text">Remove</button>` : '<input type="hidden" name="do" value="coupon"><input name="code" aria-label="Discount code" placeholder="Discount code" maxlength="30" autocomplete="off"><button class="text">Apply</button>', 'coupon')}
      <dl class="totals"><div><dt>Items</dt><dd>${money(sum)}</dd></div>${off ? `<div><dt>Discount</dt><dd>-${money(off)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${delivery ? money(delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(after + delivery)}</dd></div></dl>
      <a class="button wide" href="full-version.html">Checkout</a>` : '<div class="empty"><p>Your cart is empty.</p><a class="button" href="shop.html">See all herbs</a></div>');
    return { error, said, count, drawer };
  }
  function change(data) {
    const wanted = load('cart', {}), size = data.get('size'), item = shop.sizes[size];
    let error;
    const put = (id, n) => { const most = Math.min(20, shop.sizes[id].stock); n > 0 ? wanted[id] = Math.min(n, most) : delete wanted[id]; };
    if (data.get('do') === 'add' && item) put(size, (wanted[size] ?? 0) + Math.max(1, Number(data.get('quantity')) || 1));
    if (data.get('do') === 'set' && item) put(size, Number(data.get('quantity')));
    if (data.get('do') === 'bundle') for (const herb of shop.sets[data.get('set')]) { const id = shop.herbs[herb].first; put(id, (wanted[id] ?? 0) + 1); }
    save('cart', wanted);
    if (data.get('do') === 'coupon') {
      const code = String(data.get('code')).trim().toUpperCase(), sum = Object.entries(wanted).reduce((t, [id, n]) => t + shop.sizes[id].price * n, 0);
      save('coupon', '');
      if (code && !coupons[code]) error = 'That code does not work.';
      else if (code && !coupons[code](sum)) error = `This code needs ${code === 'HERBS10' ? '₹300' : '₹400'} or more in your cart.`;
      else save('coupon', code);
    }
    return cart(error);
  }

  const realFetch = window.fetch;
  window.fetch = async (url, options = {}) => {
    const { pathname, searchParams } = new URL(url, location.href);
    const reply = (data) => new Response(JSON.stringify(data));
    if (pathname.endsWith('api/cart.php')) return reply(options.body ? change(options.body) : cart());
    if (pathname.endsWith('api/wishlist.php')) { const list = load('wishes', []), id = options.body.get('product'), saved = list.includes(id); save('wishes', saved ? list.filter((x) => x !== id) : [...list, id]); return reply({ saved: !saved }); }
    if (pathname.endsWith('api/search.php')) {
      const q = searchParams.get('q').toLowerCase();
      return reply({ results: Object.entries(shop.herbs).filter(([, h]) => (h.name + h.hindi + h.text).toLowerCase().includes(q)).slice(0, 6).map(([slug, h]) => ({ name: h.name, hindi: h.hindi, price: h.price, image: h.image, url: `herb-${slug}.html`, field: 'none' })) });
    }
    return realFetch(fileFor(url) ?? url, options);
  };
  const push = history.pushState.bind(history);
  history.pushState = (state, title, url) => push(state, title, fileFor(url) ?? url);

  const answers = new URLSearchParams(location.search);
  if (/finder(\.html)?$/.test(location.pathname) && answers.has('for')) location.replace(['finder', answers.get('for'), answers.get('how'), answers.get('time')].join('-') + '.html');
  addEventListener('DOMContentLoaded', () => {
    const count = cart().count, badge = document.querySelector('[data-count]');
    badge.textContent = count; badge.hidden = count === 0;
    const wish = document.querySelector('[data-wish]');
    if (wish && load('wishes', []).includes(wish.elements.product.value)) { wish.querySelector('.heart').setAttribute('aria-pressed', 'true'); wish.querySelector('span').textContent = 'Saved'; }
    document.querySelector('#search form')?.addEventListener('submit', (event) => event.preventDefault());
  });
})();
