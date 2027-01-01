// The shop works without this file. It adds the cart panel, live search and motion.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

/* ---------- Google Analytics, only if the shop has an ID ---------- */
const track = (name, data) => window.gtag?.('event', name, data);
for (const note of $$('[data-track]')) {
  const data = JSON.parse(note.textContent), key = 'sent-' + data.transaction_id;
  if (data.transaction_id && localStorage.getItem(key)) continue; // reloading the page must not count the sale twice
  if (data.transaction_id) localStorage.setItem(key, 1);
  track(note.dataset.track, data);
}

/** Waits until the browser has finished painting the page, so 3D never makes it stutter. */
const quiet = () => new Promise((run) => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(run, { timeout: 1500 }) : run(), 850));

/* ---------- Messages ---------- */
function toast(text, bad = false) {
  const note = document.createElement('p');
  note.className = 'toast' + (bad ? ' bad' : '');
  note.textContent = text;
  // An open panel covers the page, so the message goes inside it.
  ($('dialog[open]') ?? document.body).append(Object.assign(document.createElement('div'), { className: 'toasts' }));
  const holder = $$('.toasts').at(-1);
  holder.append(note);
  fade(note, holder);
}
function fade(note, holder) {
  setTimeout(() => { note.classList.add('gone'); setTimeout(() => (holder ?? note).remove(), 450); }, 4200);
}
$$('.toast').forEach((note) => fade(note));

/* ---------- Panels ---------- */
document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-open]');
  if (opener) {
    const panel = document.getElementById(opener.dataset.open);
    if (!panel?.showModal || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (panel.id === 'cart') refreshCart();
    panel.showModal();
  }
  if (event.target.closest('[data-close]')) event.target.closest('dialog')?.close();
  if (event.target instanceof HTMLDialogElement) { // a click on the dark area outside the panel
    const box = event.target.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY > box.bottom) event.target.close();
  }
});

document.addEventListener('click', (event) => { if (event.target.closest('[data-print]')) print(); });

/* ---------- Cart ---------- */
const drawer = $('[data-drawer]');
function showCart(data) {
  drawer.innerHTML = data.drawer;
  const badge = $('[data-count]');
  if (badge.textContent !== String(data.count)) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  badge.textContent = data.count;
  badge.hidden = data.count === 0;
}
async function ask(url, body) {
  const response = await fetch(url, { method: body ? 'POST' : 'GET', body, headers: { Accept: 'application/json' } });
  return response.json();
}
async function refreshCart() {
  try { showCart(await ask('api/cart.php')); } catch { location.href = 'cart.php'; }
}
document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-cart]');
  if (!form) return;
  event.preventDefault();
  const button = event.submitter;
  const body = new FormData(form, button);
  const again = body.get('do') === 'again'; // everything from an earlier order
  const inPage = Boolean(form.closest('.plain')) && !again; // the full cart and checkout pages
  button?.setAttribute('disabled', '');
  try {
    const data = await ask(form.action, body);
    if (inPage) { if (data.error) sessionStorage.note = data.error; location.reload(); return; }
    if (data.drawer) showCart(data);
    if (data.error && !(again && data.added?.length)) toast(data.error, true);
    else if (again || ['add', 'bundle'].includes(body.get('do'))) {
      if (data.added?.length) track('add_to_cart', { currency: 'INR', value: data.added.reduce((sum, item) => sum + item.price * item.quantity, 0), items: data.added });
      dust(button);
      setTimeout(() => { if (!$('#cart').open) $('#cart').showModal(); if (data.error) toast(data.error, true); }, calm ? 0 : 520);
    }
  } catch { toast('That did not work. Please check your connection and try again.', true); }
  button?.removeAttribute('disabled');
});
if (sessionStorage.note) { toast(sessionStorage.note, true); delete sessionStorage.note; }

/* A puff of the herb's own colour when it goes into the cart. */
function dust(from) {
  if (calm || !from) return;
  const box = from.getBoundingClientRect();
  const style = getComputedStyle(from);
  const colour = style.getPropertyValue('--pigment') || '#5f8f1f';
  const canvas = Object.assign(document.createElement('canvas'), { className: 'dust', width: innerWidth, height: innerHeight });
  document.body.append(canvas);
  const pen = canvas.getContext('2d');
  const grains = Array.from({ length: 150 }, () => {
    const angle = Math.random() * Math.PI * 2, speed = Math.random() ** 2 * 11 + 1;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 3, size: Math.random() * 3.4 + .8, life: 1, fade: Math.random() * .018 + .014 };
  });
  (function draw() {
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = colour;
    let alive = false;
    for (const g of grains) {
      if (g.life <= 0) continue;
      alive = true;
      g.x += g.vx *= .94; g.y += g.vy = g.vy * .94 + .16; g.life -= g.fade;
      pen.globalAlpha = Math.max(0, g.life);
      pen.beginPath(); pen.arc(g.x, g.y, g.size, 0, 7); pen.fill();
    }
    alive ? requestAnimationFrame(draw) : canvas.remove();
  })();
}

/* ---------- Home page: pick a colour ---------- */
const hero = $('[data-hero]');
if (hero) {
  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('down', scrollY > hero.offsetHeight - 80), { passive: true });
  const swatches = $$('.swatches button', hero);
  // The other pictures wait until the page is ready, so they never slow down the first one.
  addEventListener('load', () => setTimeout(() => swatches.slice(1).forEach((swatch) => Object.assign(new Image(), { sizes: $('[data-hero-image]').sizes, srcset: swatch.dataset.set })), 2500));
  let burst; // the powder, once it has loaded
  const show = (swatch) => {
    for (const name of ['--field', '--pigment', '--ink']) document.body.style.setProperty(name, swatch.style.getPropertyValue(name));
    swatches.forEach((other) => other.setAttribute('aria-pressed', other === swatch));
    const image = $('[data-hero-image]');
    image.srcset = swatch.dataset.set;
    image.src = swatch.dataset.image;
    image.alt = `Pouch of ${swatch.dataset.name} powder`;
    $('[data-hero-link]').href = swatch.dataset.url;
    $('[data-hero-hindi]').textContent = swatch.dataset.hindi;
    $('[data-hero-name]').textContent = swatch.dataset.name;
    $('[data-hero-price]').textContent = swatch.dataset.price;
    burst?.(.05);
    return image.decode?.().catch(() => {});
  };
  swatches.forEach((swatch) => swatch.addEventListener('click', () => {
    if (swatch.getAttribute('aria-pressed') === 'true') return;
    if (!document.startViewTransition || calm) return void show(swatch);
    const box = swatch.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2;
    const root = document.documentElement;
    root.style.setProperty('--x', x + 'px');
    root.style.setProperty('--y', y + 'px');
    root.style.setProperty('--r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.classList.add('pour');
    document.startViewTransition(() => show(swatch)).finished.catch(() => {}).finally(() => root.classList.remove('pour'));
  }));
  // The pouch picture comes first. Only then does the powder load.
  if (!calm && 'WebGL2RenderingContext' in window && !navigator.connection?.saveData) {
    // It also waits until the heading has settled, because the browser is busy painting the page before that.
    $('[data-hero-image]').decode().then(quiet).then(() => import(new URL(hero.dataset.burst, document.baseURI))).then((powder) => powder.start(hero, $('.colour-card'))).then((pop) => { burst = pop; }).catch((problem) => console.warn(problem));
  }
}

/* ---------- The product picture grows from its tile into the product page ---------- */
const slugOf = (url) => url ? url.match(/product\.php\?.*?herb=([\w-]+)/)?.[1] ?? url.match(/herb-([\w-]+)\.html/)?.[1] : null; // .html is the GitHub preview
const tile = (slug) => slug && $(`.chip[data-slug="${CSS.escape(slug)}"] img`);
// A browser may skip the effect, for example in a hidden tab. That is fine, so it is not reported as an error.
for (const type of ['pageswap', 'pagereveal']) addEventListener(type, (event) => event.viewTransition?.ready.catch(() => {}));
addEventListener('pageswap', (event) => {
  const image = event.viewTransition && tile(slugOf(event.activation?.entry?.url));
  if (!image) return;
  $('.pd-image img')?.style.setProperty('view-transition-name', 'none');
  image.style.viewTransitionName = 'herb';
  event.viewTransition.finished.catch(() => {}).finally(() => { image.style.viewTransitionName = ''; });
});
addEventListener('pagereveal', (event) => {
  const image = event.viewTransition && tile(slugOf(window.navigation?.activation?.from?.url));
  if (!image || $('.pd-image')) return;
  image.style.viewTransitionName = 'herb';
  event.viewTransition.finished.catch(() => {}).finally(() => { image.style.viewTransitionName = ''; });
});

/* ---------- Shop: filter and sort without a full reload ---------- */
async function loadShop(url, remember = true) {
  const area = $('[data-shop]');
  area.classList.add('busy');
  try {
    const page = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
    const swap = () => { area.innerHTML = $('[data-shop]', page).innerHTML; document.title = page.title; };
    document.startViewTransition && !calm ? document.startViewTransition(swap) : swap();
    if (remember) history.pushState({ shop: true }, '', url);
  } catch { location.href = url; }
  area.classList.remove('busy');
}
if ($('[data-shop]')) {
  document.addEventListener('click', (event) => {
    const tab = event.target.closest('.tabs a');
    if (tab && !event.ctrlKey && !event.metaKey) { event.preventDefault(); loadShop(tab.href); }
  });
  document.addEventListener('change', (event) => {
    if (event.target.id === 'sort') loadShop('shop.php?' + new URLSearchParams(new FormData(event.target.form)));
  });
  addEventListener('popstate', () => loadShop(location.href, false));
}

/* ---------- Delivery date for a PIN code ---------- */
document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-pin]');
  if (!form) return;
  event.preventDefault();
  const answer = $('.pin-answer', form), data = await ask(form.action, new FormData(form)).catch(() => ({ error: 'That did not work. Please try again.' }));
  answer.textContent = data.error ?? data.text;
  answer.classList.toggle('bad', Boolean(data.error));
});
document.addEventListener('input', async ({ target }) => { // on the checkout page it also fills in the state
  if (!target.matches('.form [name=pincode]')) return;
  const note = $('[data-pin-note]'), pin = target.value.replace(/\D/g, ''), { csrf, state } = target.form.elements;
  if (pin.length !== 6) { note.textContent = ''; return; }
  const body = new FormData();
  body.append('csrf', csrf?.value ?? '');
  body.append('pin', pin);
  const data = await ask('api/pincode.php', body).catch(() => null);
  if (!data || target.value.replace(/\D/g, '') !== pin) return; // they typed on while we were asking
  note.textContent = data.error ?? data.text;
  note.classList.toggle('bad', Boolean(data.error));
  if (data.state && !state.value) { state.value = data.state; state.dispatchEvent(new Event('input', { bubbles: true })); }
});

/* ---------- Product page ---------- */
const buy = $('.pd-buy');
if (buy) {
  const quantity = $('[name=quantity]', buy), box = $('[data-heap]', buy), words = $('[data-heap-words]', buy);
  let pile, grams; // pile changes the 3D heap, once it has loaded
  const update = () => {
    const size = $('[name=size]:checked', buy);
    const stock = Number(size.dataset.stock);
    quantity.max = Math.min(20, stock);
    if (Number(quantity.value) > quantity.max) quantity.value = quantity.max;
    if (!(Number(quantity.value) >= 1)) quantity.value = 1;
    const total = Number(size.dataset.price.replace(/[₹,]/g, '')) * quantity.value;
    $('[data-price-now]', buy).textContent = '₹' + total.toLocaleString('en-IN', { minimumFractionDigits: total % 1 ? 2 : 0 });
    $('[data-stock-note]', buy).textContent = stock <= 5 ? `Only ${stock} left` : '';
    grams = size.dataset.grams * quantity.value;
    const spoons = grams / 3, step = spoons < 100 ? 5 : spoons < 1000 ? 10 : 100; // the same sum as spoon_words() in functions.php
    words.textContent = `${grams < 1000 ? grams + ' g' : grams / 1000 + ' kg'} is about ${(Math.round(spoons / step) * step).toLocaleString('en-US')} teaspoons.`;
    pile?.(grams);
  };
  const [less, more] = $$('[data-stepper] button', buy);
  less.onclick = () => { quantity.value = Math.max(1, quantity.value - 1); update(); };
  more.onclick = () => { quantity.value = Math.min(quantity.max, Number(quantity.value) + 1); update(); };
  buy.addEventListener('change', update);
  update();
  const plain = (problem) => { if (problem) console.warn(problem); box.classList.add('only-words'); };
  if (!('WebGL2RenderingContext' in window) || navigator.connection?.saveData) plain();
  else new IntersectionObserver(([entry], watcher) => {
    if (!entry.isIntersecting) return;
    watcher.disconnect();
    quiet().then(() => import(new URL(box.dataset.heap, document.baseURI))).then((heap) => heap.start(box, grams)).then((change) => { pile = change; pile(grams); }).catch(plain);
  }, { rootMargin: '200px 0px' }).observe(box);
}
document.addEventListener('submit', async (event) => {
  const form = event.target.closest('[data-wish]');
  if (!form) return;
  event.preventDefault();
  const data = await ask(form.action, new FormData(form)).catch(() => ({ error: 'That did not work. Please try again.' }));
  if (data.error) return toast(data.error, true);
  const button = $('.heart', form);
  button.setAttribute('aria-pressed', data.saved);
  $('span', button).textContent = data.saved ? 'Saved' : 'Save to wishlist';
  if (data.saved) dust($('svg', button));
});

/* ---------- Search ---------- */
const searchBox = $('#q'), results = $('.search-results');
let waiting, latest = 0;
searchBox?.addEventListener('input', () => {
  clearTimeout(waiting);
  waiting = setTimeout(async () => {
    const mine = ++latest, text = searchBox.value.trim();
    if (text.length < 2) return results.replaceChildren();
    const data = await ask('api/search.php?q=' + encodeURIComponent(text)).catch(() => ({ results: [] }));
    if (mine !== latest) return; // a newer search has already started
    results.replaceChildren(...data.results.map((item) => {
      const link = Object.assign(document.createElement('a'), { href: item.url });
      const image = Object.assign(document.createElement('img'), { src: item.image, alt: '' });
      image.style.background = item.field;
      const words = document.createElement('span');
      words.append(Object.assign(document.createElement('b'), { textContent: item.name }), `${item.hindi}, from ${item.price}`);
      link.append(image, words);
      return link;
    }));
    if (!data.results.length) results.append(Object.assign(document.createElement('p'), { textContent: 'No herb matches that yet.' }));
  }, 180);
});

/* ---------- Herb finder ---------- */
const finder = $('[data-finder]');
if (finder) {
  const steps = $$('fieldset', finder), back = $('[data-back]', finder), count = $('[data-step]', finder);
  let now = 0;
  const sift = () => { // herbs that do not suit the answers shrink away
    const picks = steps.map((step) => $('input:checked', step)?.value).filter(Boolean);
    for (const herb of $$('.finder-herbs li', finder)) {
      const fits = herb.dataset.fits.split(' ');
      const missing = picks.filter((pick) => !fits.includes(pick)).length;
      herb.className = picks.length && !fits.includes(picks[0]) ? 'out' : missing ? 'less' : '';
    }
  };
  const show = (index) => {
    now = index;
    steps.forEach((step, i) => step.classList.toggle('now', i === index));
    finder.style.setProperty('--field', steps[index].dataset.field);
    back.hidden = index === 0;
    count.textContent = `Question ${index + 1} of ${steps.length}`;
  };
  finder.addEventListener('change', () => { sift(); setTimeout(() => { now < steps.length - 1 ? (show(now + 1), $('input', steps[now]).focus({ preventScroll: true })) : finder.submit(); }, calm ? 0 : now < steps.length - 1 ? 420 : 800); });
  back.onclick = () => { $$('input', steps[now]).concat($$('input', steps[now - 1])).forEach((input) => { input.checked = false; }); sift(); show(now - 1); };
  show(0);
}

/* ---------- The 3D mixing glass ---------- */
// It loads only after you start to scroll, so it never slows down the page. If it cannot run, the steps turn into a normal short list.
const mix = $('[data-mix]');
if (mix) {
  const short = $('[data-steps=short]', mix), full = $('[data-steps=full]', mix); // only recipe pages have these buttons
  const plain = (problem) => { if (problem) console.warn(problem); mix.classList.add('plain'); if (full) full.hidden = true; };
  let asked = false;
  const load = () => {
    if (asked || mix.classList.contains('plain')) return;
    asked = true;
    import(new URL(mix.dataset.mix, document.baseURI)).then((scene) => scene.start(mix)).catch(plain);
  };
  const choose = (list) => { mix.classList.toggle('plain', list); full.hidden = !list; };
  const change = (list) => {
    choose(list);
    localStorage.setItem('steps', list ? 'short' : 'full'); // remembered for the next recipe
    mix.scrollIntoView({ behavior: 'instant' });
    (list ? full : short).focus({ preventScroll: true });
    load();
  };
  if (!('WebGL2RenderingContext' in window) || navigator.connection?.saveData) plain();
  else {
    if (short) {
      short.onclick = () => change(true);
      full.onclick = () => change(false);
      if (localStorage.getItem('steps') === 'short') choose(true);
    }
    addEventListener('scroll', load, { once: true, passive: true }); // early, so the glass is ready when you reach it
    if (!hero) addEventListener('load', () => setTimeout(() => window.requestIdleCallback ? requestIdleCallback(load, { timeout: 2500 }) : load(), 1200)); // on recipe and herb pages it is close to the top, so it gets ready once the page is quiet
    new IntersectionObserver(([entry]) => { if (entry.isIntersecting) load(); }, { rootMargin: '300px 0px' }).observe(mix);
  }
}
