// Checkout, order and tracking pages for the GitHub preview, which has no PHP or database.
// They show the same pages as checkout.php, order.php and track.php. An order goes into the same made-up data
// as the admin demo, so the "shop owner" sees it arrive. Nothing is sent anywhere.
// tools/make-admin-demo.mjs compares these pages with the real ones, and stops if they differ.
import { STATUSES, date, e, money, moveStock, openStore } from './admin/demo.js';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep'];
const FIELDS = { name: 100, email: 190, phone: 15, address: 255, city: 80, state: 80, pincode: 6, note: 300, payment: 10 };
const colours = (p) => `--field:${e(p.color_field)};--pigment:${e(p.color_pigment)};--ink:${e(p.color_ink)}`;
const picture = (p) => p?.picture ?? (p?.image ? 'assets/img/products/' + e(p.image) : 'assets/img/no-image.svg');
const packs = (n) => `${n} ${n === 1 ? 'pack' : 'packs'}`;

/* ---------- The pages ---------- */
function totals(cart) {
  return `<form method="post" action="api/cart.php" data-cart class="coupon">${cart.coupon ? `<input type="hidden" name="do" value="coupon"><input type="hidden" name="code" value=""><p>Code <b>${e(cart.coupon)}</b> is on.</p><button class="text">Remove</button>` : '<input type="hidden" name="do" value="coupon"><label class="sr" for="code-x">Discount code</label><input id="code-x" name="code" placeholder="Discount code" maxlength="30" autocomplete="off"><button class="text">Apply</button>'}</form>
<dl class="totals"><div><dt>Items</dt><dd>${money(cart.subtotal)}</dd></div>${cart.discount > 0 ? `<div><dt>Discount</dt><dd>${money(-cart.discount)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${cart.delivery > 0 ? money(cart.delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(cart.total)}</dd></div></dl>`;
}

export function checkoutPage(state, cart, form, errors = {}) {
  const input = (name, label, more) => { const bad = errors[name]; return `<label>${label}<input name="${name}" value="${e(form[name])}" ${more}${bad ? ` aria-invalid="true" aria-describedby="e-${name}"` : ''}>${bad ? `<span class="error" id="e-${name}">${e(bad)}</span>` : ''}</label>`; };
  const product = (slug) => state.products.find((p) => p.slug === slug);
  return `<section class="plain"><h1>Checkout</h1>${Object.keys(errors).length ? `<p class="error" role="alert" style="color:var(--bad);margin-bottom:1.5rem">Please fix the fields marked in red.</p>` : ''}
<div class="split"><form method="post" class="form" novalidate><h2>Your details</h2>${input('name', 'Full name', 'autocomplete="name" maxlength="100" required')}
<div class="two">${input('email', 'Email', 'type="email" autocomplete="email" maxlength="190" required')}${input('phone', 'Mobile number', 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="15" required')}</div>
<h2>Delivery address</h2>${input('address', 'House number, street and area', 'autocomplete="street-address" maxlength="255" required')}
<div class="two">${input('city', 'City or town', 'autocomplete="address-level2" maxlength="80" required')}${input('pincode', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" maxlength="6" required')}</div>
<label>State<select name="state" autocomplete="address-level1"${errors.state ? ' aria-invalid="true"' : ''}><option value="">Choose</option>${STATES.map((name) => `<option${name === form.state ? ' selected' : ''}>${name}</option>`).join('')}</select>${errors.state ? `<span class="error">${e(errors.state)}</span>` : ''}</label>
${input('note', 'Note for delivery (optional)', 'maxlength="300"')}
<h2>Payment</h2>
<label class="pick"><input type="radio" name="payment" value="cod"${form.payment !== 'demo' ? ' checked' : ''}><span><b>Cash on delivery</b>Pay when the parcel reaches you.</span></label>
<label class="pick"><input type="radio" name="payment" value="demo"${form.payment === 'demo' ? ' checked' : ''}><span><b>Online payment (demo)</b>No card details are asked for, and no money is taken.</span></label>
<button class="button">Place order, ${money(cart.total)}</button><p class="soft">This is a demo shop. Please use made-up details.</p></form>
<aside class="summary"><h2>Your order</h2><ul class="lines">${cart.items.map((i) => `<li style="${colours(product(i.slug))}"><img src="${picture(product(i.slug))}" alt="" width="96" height="96"><div><span class="line-name">${e(i.name)}</span><span class="soft">${i.grams} g, ${packs(i.quantity)}</span></div><span class="line-price">${money(i.price * i.quantity)}</span></li>`).join('')}</ul>
${totals(cart)}<a href="full-version.html" data-open="cart">Change the cart</a></aside></div></section>`;
}

export function orderPage(state, order, isNew) {
  const steps = STATUSES.slice(0, 4), at = steps.indexOf(order.status);
  return `<section class="plain"><h1>${isNew ? 'Thank you, ' + e(order.name.split(' ')[0]) : 'Order ' + order.number}</h1>
<p>Order <b>${order.number}</b>, placed on ${date('j F Y', order.at)}.${isNew ? ' Keep this number to track it.' : ''}</p>
${order.status === 'Cancelled' ? '<p style="margin:2rem 0"><b>This order was cancelled.</b></p>' : `<ol class="steps">${steps.map((step, i) => `<li class="${i <= at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${step}</li>`).join('')}</ol>`}
<div class="split"><div><ul class="lines">${order.items.map((i) => { const p = state.products.find((x) => x.id === i.product); return `<li${p ? ` style="${colours(p)}"` : ''}><img src="${picture(p)}" alt="" width="96" height="96"><div><span class="line-name">${e(i.name)}</span><span class="soft">${i.grams} g, ${packs(i.quantity)}</span>${order.status === 'Delivered' && p?.slug ? `<br><a href="herb-${e(p.slug)}.html#reviews">Write a review</a>` : ''}</div><span class="line-price">${money(i.price * i.quantity)}</span></li>`; }).join('')}</ul></div>
<aside class="summary"><h2>Summary</h2><dl class="totals"><div><dt>Items</dt><dd>${money(order.subtotal)}</dd></div>${order.discount > 0 ? `<div><dt>Discount (${e(order.coupon)})</dt><dd>${money(-order.discount)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${order.delivery > 0 ? money(order.delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(order.total)}</dd></div></dl>
<p><b>Payment</b><br>${order.payment === 'cod' ? 'Cash on delivery' : 'Online payment (demo)'}</p>
<p style="margin-top:1rem"><b>Deliver to</b><br>${e(order.name)}<br>${e(order.address)}<br>${e(order.city)}, ${e(order.state)} ${e(order.pincode)}<br>${e(order.phone)}</p>
<p class="no-print" style="margin-top:1.4rem"><button class="text" style="padding-left:0" data-print>Print</button></p>
${order.status === 'Placed' ? '<form method="post" class="no-print"><input type="hidden" name="do" value="cancel"><button class="text" style="padding-left:0">Cancel this order</button></form>' : ''}</aside></div></section>`;
}

export function trackPage(form = {}, error = '') {
  return `<section class="plain narrow"><h1>Track an order</h1><p>Your order number starts with CH.</p>
<form method="post" class="form">${error ? `<p class="error" role="alert">${e(error)}</p>` : ''}<label>Order number<input name="number" value="${e(form.number)}" maxlength="9" required></label><label>Email used for the order<input name="email" type="email" value="${e(form.email)}" autocomplete="email" required></label><button class="button">Find my order</button></form></section>`;
}

/* ---------- The rules, the same as in checkout.php ---------- */
export function readForm(data) {
  const form = Object.fromEntries(Object.entries(FIELDS).map(([field, max]) => [field, String(data.get(field) ?? '').trim().slice(0, max)])), errors = {};
  form.phone = form.phone.replace(/\D/g, '').slice(-10);
  if (!form.name) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(form.email)) errors.email = 'Enter an email like name@example.com.';
  if (!/^[6-9]\d{9}$/.test(form.phone)) errors.phone = 'Enter a 10-digit mobile number.';
  if ([...form.address].length < 8) errors.address = 'Enter the house number, street and area.';
  if (!form.city) errors.city = 'Enter your city or town.';
  if (!STATES.includes(form.state)) errors.state = 'Choose your state.';
  if (!/^[1-9]\d{5}$/.test(form.pincode)) errors.pincode = 'Enter a 6-digit PIN code.';
  if (!['cod', 'demo'].includes(form.payment)) errors.payment = 'Choose how to pay.';
  return { form, errors };
}

export function placeOrder(state, cart, form, at, number) {
  while (!number || state.orders.some((o) => o.number === number)) number = 'CH' + (1000000 + Math.floor(Math.random() * 9000000));
  const items = cart.items.map((i) => ({ product: state.products.find((p) => p.slug === i.slug).id, name: i.name, grams: i.grams, price: i.price, quantity: i.quantity }));
  const order = { id: Math.max(0, ...state.orders.map((o) => o.id)) + 1, number, ...form, items, subtotal: cart.subtotal, discount: cart.discount, delivery: cart.delivery, total: cart.total, coupon: cart.coupon, status: 'Placed', at };
  state.orders.push(order); moveStock(state, order, -1);
  return order;
}

export function cancelOrder(state, order) {
  if (order.status !== 'Placed') return false;
  order.status = 'Cancelled'; moveStock(state, order, 1);
  return true;
}

/* ---------- In the browser ---------- */
async function begin() {
  const main = document.querySelector('#main'), page = location.pathname.split('/').pop().replace('.html', ''), store = await openStore('./admin/data.js');
  const mine = () => { try { return JSON.parse(localStorage.getItem('cleanherbs-mine')) ?? []; } catch { return []; } }, remember = (number) => localStorage.setItem('cleanherbs-mine', JSON.stringify([...mine(), number]));
  const say = (text, kind = 'ok') => { const note = Object.assign(document.createElement('p'), { className: 'toast ' + kind, textContent: text }); document.querySelector('.toasts').append(note); setTimeout(() => note.remove(), 4600); };
  const strip = (text, action) => `<div class="demo-strip"><p>${text}</p>${action}</div>`, title = (text) => { document.title = text + ' | Clean Herbs'; };
  let draft; try { draft = JSON.parse(sessionStorage.getItem('checkout')); } catch {}
  draft ??= { payment: 'cod' };

  const views = {
    checkout(errors) {
      const cart = previewCart(); title('Checkout');
      if (!cart.items.length) { main.innerHTML = '<section class="plain narrow"><h1>Checkout</h1><p style="margin-bottom:1.5rem">Your cart is empty. Add a herb first, then come back.</p><a class="button" href="shop.html">See all herbs</a></section>'; return; }
      main.innerHTML = strip('<b>Test checkout.</b> No money is taken, and nothing you type leaves your browser.', '<button type="button" data-fill>Fill in made-up details</button>') + checkoutPage(store.state, cart, draft, errors);
      if (errors) main.querySelector('[aria-invalid=true]')?.focus();
    },
    order() {
      const query = new URLSearchParams(location.search), number = query.get('number'), order = store.state.orders.find((o) => o.number === number);
      if (!order || !mine().includes(number)) return location.replace('track.html');
      title('Order ' + number);
      main.innerHTML = strip(order.status === 'Cancelled' ? 'The shop owner can see that this order was cancelled, and the packs are back in stock.' : order.status === 'Placed' ? '<b>Now be the shop owner.</b> This order is waiting in the admin demo. Change its status there, and this page changes too.' : '<b>The shop owner changed this order.</b> This page follows the admin demo by itself.', `<a href="admin/order.html?id=${order.id}" target="_blank">Open it as the owner</a>`) + orderPage(store.state, order, query.has('new') && order.status === 'Placed');
    },
    track(form, error) { title('Track an order'); main.innerHTML = trackPage(form, error); },
  };

  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-print]')) print();
    if (event.target.closest('[data-fill]')) { const { phone, ...person } = store.people[Math.floor(Math.random() * store.people.length)]; draft = { ...draft, ...person, phone: '9999999999' }; sessionStorage.setItem('checkout', JSON.stringify(draft)); views.checkout(); }
  });
  main.addEventListener('input', (event) => { if (page === 'checkout' && event.target.form?.matches('.form')) { draft = Object.fromEntries(new FormData(event.target.form)); sessionStorage.setItem('checkout', JSON.stringify(draft)); } });
  main.addEventListener('submit', (event) => {
    if (event.target.matches('[data-cart]')) return; // app.js looks after the discount code
    event.preventDefault(); const data = new FormData(event.target); store.load();
    if (page === 'checkout') {
      const { form, errors } = readForm(data), cart = previewCart(); draft = form; if (Object.keys(errors).length || !cart.items.length) return views.checkout(errors);
      const order = placeOrder(store.state, cart, form, Date.now()); store.save(); remember(order.number); emptyCart(); sessionStorage.removeItem('checkout');
      location.href = `order.html?number=${order.number}&new=1`;
    }
    if (page === 'order') { const order = store.state.orders.find((o) => o.number === new URLSearchParams(location.search).get('number')), done = cancelOrder(store.state, order); store.save(); views.order(); say(done ? 'Your order is cancelled.' : 'This order can no longer be cancelled.', done ? 'ok' : 'bad'); }
    if (page === 'track') {
      const number = String(data.get('number')).trim().toUpperCase(), email = String(data.get('email')).trim(), order = store.state.orders.find((o) => o.number === number && o.email.toLowerCase() === email.toLowerCase());
      if (!order) return views.track({ number: data.get('number'), email }, 'We could not find an order with that number and email.');
      remember(number); location.href = 'order.html?number=' + number;
    }
  });
  addEventListener('cartchange', () => { if (page === 'checkout') views.checkout(); });
  store.watch(() => { if (page === 'order') views.order(); }); // the owner changed something in another tab
  views[page]?.();
}
if (typeof document !== 'undefined') begin();
