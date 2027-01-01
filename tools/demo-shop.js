// Checkout, order, bill, return and tracking pages for the GitHub preview, which has no PHP or database.
// They show the same pages as the .php files with the same names. An order goes into the same made-up data
// as the admin demo, so the "shop owner" sees it arrive. Nothing is sent anywhere.
// tools/make-admin-demo.mjs compares these pages with the real ones, and stops if they differ.
import { RETURN_REASONS, STATUSES, date, deliveryTo, deliveryWords, e, isLate, lines as breaks, money, moveStock, onTheWay, openStore, pinStates, returnPacks } from './admin/demo.js';

const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep'];
const FIELDS = { name: 100, email: 190, phone: 15, address: 255, city: 80, state: 80, pincode: 6, note: 300, payment: 10 };
const STATE_CODES = { 'Andhra Pradesh': '37', 'Arunachal Pradesh': '12', Assam: '18', Bihar: '10', Chhattisgarh: '22', Delhi: '07', Goa: '30', Gujarat: '24', Haryana: '06', 'Himachal Pradesh': '02', 'Jammu and Kashmir': '01', Jharkhand: '20', Karnataka: '29', Kerala: '32', Ladakh: '38', 'Madhya Pradesh': '23', Maharashtra: '27', Manipur: '14', Meghalaya: '17', Mizoram: '15', Nagaland: '13', Odisha: '21', Puducherry: '34', Punjab: '03', Rajasthan: '08', Sikkim: '11', 'Tamil Nadu': '33', Telangana: '36', Tripura: '16', 'Uttar Pradesh': '09', Uttarakhand: '05', 'West Bengal': '19', 'Andaman and Nicobar Islands': '35', Chandigarh: '04', 'Dadra and Nagar Haveli and Daman and Diu': '26', Lakshadweep: '31' };
const SHOP = { address: '12 Sample Street, Pune', state: 'Maharashtra', pincode: '411001', gstin: '27ABCDE1234F1Z5 (sample)', rate: 5, hsn: { turmeric: '0910', methi: '0910', cinnamon: '0906', beetroot: '0712', 'multani-mitti': '2508', other: '1211' } }; // as in includes/config.php
const colours = (p) => `--field:${e(p.color_field)};--pigment:${e(p.color_pigment)};--ink:${e(p.color_ink)}`;
const picture = (p) => p?.picture ?? (p?.image ? 'assets/img/products/' + e(p.image) : 'assets/img/no-image.svg');
const packs = (n) => `${n} ${n === 1 ? 'pack' : 'packs'}`;

/* ---------- The pages ---------- */
function totals(cart) {
  return `<form method="post" action="api/cart.php" data-cart class="coupon">${cart.coupon ? `<input type="hidden" name="do" value="coupon"><input type="hidden" name="code" value=""><p>Code <b>${e(cart.coupon)}</b> is on.</p><button class="text">Remove</button>` : '<input type="hidden" name="do" value="coupon"><label class="sr" for="code-x">Discount code</label><input id="code-x" name="code" placeholder="Discount code" maxlength="30" autocomplete="off"><button class="text">Apply</button>'}</form>
<dl class="totals"><div><dt>Items</dt><dd>${money(cart.subtotal)}</dd></div>${cart.discount > 0 ? `<div><dt>Discount</dt><dd>${money(-cart.discount)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${cart.delivery > 0 ? money(cart.delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(cart.total)}</dd></div></dl>`;
}

export function checkoutPage(state, cart, form, errors = {}, now = Date.now()) {
  const near = deliveryTo(form.pincode ?? '', now);
  const input = (name, label, more) => { const bad = errors[name]; return `<label>${label}<input name="${name}" value="${e(form[name])}" ${more}${bad ? ` aria-invalid="true" aria-describedby="e-${name}"` : ''}>${bad ? `<span class="error" id="e-${name}">${e(bad)}</span>` : ''}</label>`; };
  const product = (slug) => state.products.find((p) => p.slug === slug);
  return `<section class="plain"><h1>Checkout</h1>${Object.keys(errors).length ? `<p class="error" role="alert" style="color:var(--bad);margin-bottom:1.5rem">Please fix the fields marked in red.</p>` : ''}
<div class="split"><form method="post" class="form" novalidate><h2>Your details</h2>${input('name', 'Full name', 'autocomplete="name" maxlength="100" required')}
<div class="two">${input('email', 'Email', 'type="email" autocomplete="email" maxlength="190" required')}${input('phone', 'Mobile number', 'type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="15" required')}</div>
<h2>Delivery address</h2>${input('address', 'House number, street and area', 'autocomplete="street-address" maxlength="255" required')}
<div class="two">${input('city', 'City or town', 'autocomplete="address-level2" maxlength="80" required')}${input('pincode', 'PIN code', 'inputmode="numeric" autocomplete="postal-code" maxlength="6" required')}</div>
<p class="pin-answer" data-pin-note aria-live="polite">${typeof near === 'string' ? '' : e(deliveryWords(near))}</p>
<label>State<select name="state" autocomplete="address-level1"${errors.state ? ' aria-invalid="true"' : ''}><option value="">Choose</option>${STATES.map((name) => `<option${name === form.state ? ' selected' : ''}>${name}</option>`).join('')}</select>${errors.state ? `<span class="error">${e(errors.state)}</span>` : ''}</label>
${input('note', 'Note for delivery (optional)', 'maxlength="300"')}
<h2>Payment</h2>
<label class="pick"><input type="radio" name="payment" value="cod"${form.payment !== 'demo' ? ' checked' : ''}><span><b>Cash on delivery</b>Pay when the parcel reaches you.</span></label>
<label class="pick"><input type="radio" name="payment" value="demo"${form.payment === 'demo' ? ' checked' : ''}><span><b>Online payment (demo)</b>No card details are asked for, and no money is taken.</span></label>
<button class="button">Place order, ${money(cart.total)}</button><p class="soft">This is a demo shop. Please use made-up details.</p></form>
<aside class="summary"><h2>Your order</h2><ul class="lines">${cart.items.map((i) => `<li style="${colours(product(i.slug))}"><img src="${picture(product(i.slug))}" alt="" width="96" height="96"><div><span class="line-name">${e(i.name)}</span><span class="soft">${i.grams} g, ${packs(i.quantity)}</span></div><span class="line-price">${money(i.price * i.quantity)}</span></li>`).join('')}</ul>
${totals(cart)}<a href="full-version.html" data-open="cart">Change the cart</a></aside></div></section>`;
}

/** Only delivered orders, only for seven days, and only once. */
export const canReturn = (state, order, now) => order.status === 'Delivered' && order.deliveredAt > now - 7 * 864e5 && !state.returns.some((r) => r.order === order.id);

function returnBox(order, r) {
  const news = { Asked: 'We are looking at it. The answer will show here.', Approved: r.reason === 'missing' ? 'Approved. We will refund you soon.' : 'Approved. Please keep the packs ready for the courier. We refund you when they reach us.', Refunded: r.refundedAt && `Refunded on ${date('j F Y', r.refundedAt)}.`, Refused: 'We could not accept this return.' }[r.status];
  return `<div class="return-box"><h2>Your return</h2><p>${news}</p>${r.answer ? `<p>Message from the shop: ${breaks(r.answer)}</p>` : ''}<p class="soft">${e(returnPacks(order, r.packs))}. ${r.status === 'Refused' ? 'You can send us a message if something is not clear.' : `Refund: ${money(r.amount)}.`}</p></div>`;
}

export function orderPage(state, order, isNew, now = Date.now()) {
  const back = state.returns.find((r) => r.order === order.id), steps = STATUSES.slice(0, 4), at = steps.indexOf(order.status);
  return `<section class="plain"><h1>${isNew ? 'Thank you, ' + e(order.name.split(' ')[0]) : 'Order ' + order.number}</h1>
<p>Order <b>${order.number}</b>, placed on ${date('j F Y', order.at)}.${isNew ? ' Keep this number to track it.' : ''}</p>
${onTheWay(order) ? `<p>${isLate(order, now) ? 'Sorry, this is taking longer than we promised. It was expected by' : 'Expected by'} <b>${date('l j F', order.expected)}</b>.</p>` : ''}
${order.status === 'Cancelled' ? '<p style="margin:2rem 0"><b>This order was cancelled.</b></p>' : `<ol class="steps">${steps.map((step, i) => `<li class="${i <= at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${step}</li>`).join('')}</ol>`}
<div class="split"><div><ul class="lines">${order.items.map((i) => { const p = state.products.find((x) => x.id === i.product); return `<li${p ? ` style="${colours(p)}"` : ''}><img src="${picture(p)}" alt="" width="96" height="96"><div><span class="line-name">${e(i.name)}</span><span class="soft">${i.grams} g, ${packs(i.quantity)}</span>${order.status === 'Delivered' && p?.slug ? `<br><a href="herb-${e(p.slug)}.html#reviews">Write a review</a>` : ''}</div><span class="line-price">${money(i.price * i.quantity)}</span></li>`; }).join('')}</ul>
${back ? returnBox(order, back) : ''}${order.bill || order.status === 'Cancelled' ? `<div class="order-tools no-print"><form method="post" action="api/cart.php" data-cart><input type="hidden" name="do" value="again"><input type="hidden" name="number" value="${order.number}"><button class="button">Order again</button></form>${order.bill ? `<a class="button outline" href="bill.html?number=${order.number}">See the GST bill</a>` : ''}${canReturn(state, order, now) ? `<a class="button outline" href="return.html?number=${order.number}">Return something</a>` : ''}</div><p class="soft no-print">Ordering again uses today’s prices.</p>` : '<p class="soft no-print order-tools">Your GST bill will be ready when the order is packed.</p>'}</div>
<aside class="summary"><h2>Summary</h2><dl class="totals"><div><dt>Items</dt><dd>${money(order.subtotal)}</dd></div>${order.discount > 0 ? `<div><dt>Discount (${e(order.coupon)})</dt><dd>${money(-order.discount)}</dd></div>` : ''}<div><dt>Delivery</dt><dd>${order.delivery > 0 ? money(order.delivery) : 'Free'}</dd></div><div class="grand"><dt>Total</dt><dd>${money(order.total)}</dd></div>${order.refunded > 0 ? `<div><dt>Refunded</dt><dd>${money(-order.refunded)}</dd></div>` : ''}</dl>
<p><b>Payment</b><br>${order.payment === 'cod' ? 'Cash on delivery' : 'Online payment (demo)'}</p>
<p style="margin-top:1rem"><b>Deliver to</b><br>${e(order.name)}<br>${e(order.address)}<br>${e(order.city)}, ${e(order.state)} ${e(order.pincode)}<br>${e(order.phone)}</p>
<p class="no-print" style="margin-top:1.4rem"><button class="text" style="padding-left:0" data-print>Print</button></p>
${order.status === 'Placed' ? '<form method="post" class="no-print"><input type="hidden" name="do" value="cancel"><button class="text" style="padding-left:0">Cancel this order</button></form>' : ''}</aside></div></section>`;
}

/** Every line of the bill, in paise. The same sums as bill_lines() in includes/bill.php. */
function billLines(state, order) {
  const paise = (rupees) => Math.round(rupees * 100), { rate, hsn } = SHOP, subtotal = paise(order.subtotal); let left = paise(order.discount);
  const lines = order.items.map((i, n) => {
    const full = paise(i.price) * i.quantity, off = n === order.items.length - 1 ? left : Math.round(paise(order.discount) * full / subtotal); left -= off;
    return { name: `${i.name}, ${i.grams} g`, hsn: hsn[state.products.find((p) => p.id === i.product)?.slug] ?? hsn.other, quantity: i.quantity, price: paise(i.price), off, total: full - off };
  });
  if (order.delivery > 0) lines.push({ name: 'Delivery', hsn: '', quantity: 1, price: paise(order.delivery), off: 0, total: paise(order.delivery) });
  for (const line of lines) { line.tax = order.state === SHOP.state ? 2 * Math.round(line.total * rate / (200 + 2 * rate)) : Math.round(line.total * rate / (100 + rate)); line.before = line.total - line.tax; }
  return lines;
}

function inWords(paise) {
  const small = ',one,two,three,four,five,six,seven,eight,nine,ten,eleven,twelve,thirteen,fourteen,fifteen,sixteen,seventeen,eighteen,nineteen'.split(','), tens = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
  const say = (n) => { for (const [size, name] of [[1e7, 'crore'], [1e5, 'lakh'], [1e3, 'thousand'], [100, 'hundred']]) if (n >= size) return `${say(Math.floor(n / size))} ${name} ${say(n % size)}`.trim(); return n < 20 ? small[n] : tens[Math.floor(n / 10)] + (n % 10 ? '-' + small[n % 10] : ''); };
  const rupees = Math.floor(paise / 100), text = (rupees ? say(rupees) : 'zero') + (rupees === 1 ? ' rupee' : ' rupees') + (paise % 100 ? ` and ${say(paise % 100)} paise` : '') + ' only';
  return text[0].toUpperCase() + text.slice(1);
}

export function billPage(state, order) {
  const lines = billLines(state, order), sum = (what) => lines.reduce((total, line) => total + line[what], 0), rupees = (paise) => money(paise / 100), { rate } = SHOP, cut = order.discount > 0, num = (text) => `<td class="num">${text}</td>`;
  return `<section class="plain bill"><p class="no-print bill-tools"><a href="order.html?number=${order.number}">Back to the order</a><button class="button" data-print>Print or save as PDF</button></p>
${order.status === 'Cancelled' ? '<p><b>This order was cancelled.</b></p>' : ''}
<div class="bill-head"><div><p class="logo">Clean Herbs</p><p>${SHOP.address}<br>${SHOP.state} (${STATE_CODES[SHOP.state]}) ${SHOP.pincode}<br>GSTIN ${SHOP.gstin}</p></div>
<div><h1>Tax invoice</h1><p>Bill <b>${order.bill}</b><br>Date ${date('j F Y', order.billedAt)}<br>Order ${order.number}</p></div></div>
<div class="bill-head"><div><h2>Bill and deliver to</h2><p>${e(order.name)}<br>${e(order.address)}<br>${e(order.city)}, ${e(order.state)} ${e(order.pincode)}<br>${e(order.phone)}</p></div>
<div><h2>Place of supply</h2><p>${e(order.state)} (${STATE_CODES[order.state] ?? ''})</p><h2>Payment</h2><p>${order.payment === 'cod' ? 'Cash on delivery' : 'Online payment (demo)'}</p></div></div>
<div class="scroll"><table class="table"><thead><tr><th>Item</th><th>HSN</th><th class="num">Packs</th><th class="num">Price</th>${cut ? '<th class="num">Discount</th>' : ''}<th class="num">Before GST</th><th class="num">GST ${rate}%</th><th class="num">Total</th></tr></thead>
<tbody>${lines.map((line) => `<tr><td>${e(line.name)}</td><td>${line.hsn}</td>${num(line.quantity)}${num(rupees(line.price))}${cut ? num(rupees(line.off)) : ''}${num(rupees(line.before))}${num(rupees(line.tax))}${num(rupees(line.total))}</tr>`).join('')}</tbody></table></div>
<div class="bill-sum"><p><b>In words</b><br>${inWords(sum('total'))}</p><dl class="totals"><div><dt>Before GST</dt><dd>${rupees(sum('before'))}</dd></div>${order.state === SHOP.state ? ['CGST', 'SGST'].map((name) => `<div><dt>${name} ${rate / 2}%</dt><dd>${rupees(sum('tax') / 2)}</dd></div>`).join('') : `<div><dt>IGST ${rate}%</dt><dd>${rupees(sum('tax'))}</dd></div>`}<div class="grand"><dt>Total</dt><dd>${rupees(sum('total'))}</dd></div></dl></div>
${order.refunded > 0 ? `<p>${money(order.refunded)} of this bill was refunded.</p>` : ''}<p class="soft">This is a sample bill from a demo shop. The GST number is not real, and this is not a valid tax invoice.</p></section>`;
}

/** What the customer gets back, in rupees. The same sum as refund_for() in includes/returns.php. */
export function refundFor(state, order, picked) {
  const lines = billLines(state, order), whole = order.items.every((item, i) => picked[i] === item.quantity);
  return (order.items.reduce((sum, item, i) => sum + Math.floor(lines[i].total * picked[i] / item.quantity), 0) + (whole ? Math.round(order.delivery * 100) : 0)) / 100;
}

export function returnPage(state, order, { picked = order.items.map(() => 0), reason = '', note = '' } = {}, errors = {}) {
  const error = (name) => errors[name] ? `<p class="error" role="alert">${errors[name]}</p>` : '';
  return `<section class="plain"><h1>Return something</h1><p>Order <b>${order.number}</b>. Opened pouches cannot come back, because they are food and skin care. If something went wrong, tell us here.</p>
<form method="post" class="form return-form" novalidate><h2>Which packs?</h2>${error('packs')}
<ul class="lines">${order.items.map((i, n) => { const p = state.products.find((x) => x.id === i.product); return `<li${p ? ` style="${colours(p)}"` : ''}><img src="${picture(p)}" alt="" width="96" height="96"><div><span class="line-name">${e(i.name)}</span><span class="soft">${i.grams} g</span></div><select name="packs[${n}]" aria-label="Packs of ${e(i.name)} to return">${Array.from({ length: i.quantity + 1 }, (_, k) => `<option value="${k}"${k === picked[n] ? ' selected' : ''}>${k === 0 ? 'Keep' : `${k} of ${i.quantity}`}</option>`).join('')}</select></li>`; }).join('')}</ul>
<h2>What went wrong?</h2>${error('reason')}${Object.entries(RETURN_REASONS).map(([key, label]) => `<label class="pick"><input type="radio" name="reason" value="${key}"${key === reason ? ' checked' : ''}><span><b>${label}</b></span></label>`).join('')}
<label>Anything else? (optional)<textarea name="note" rows="3" maxlength="500">${e(note)}</textarea></label>
<p class="soft">You get back what you paid for these packs. If the whole order comes back, you also get the delivery charge.</p>
<div class="order-tools"><button class="button">Ask for a return</button><a class="button outline" href="order.html?number=${order.number}">Go back</a></div></form></section>`;
}

/** Reads the return form. With no mistakes it also saves the request. */
export function askReturn(state, order, data, now) {
  const picked = order.items.map((item, i) => Math.max(0, Math.min(item.quantity, parseInt(data.get(`packs[${i}]`)) || 0))), reason = String(data.get('reason') ?? ''), note = String(data.get('note') ?? '').trim().slice(0, 500), errors = {};
  if (!picked.some(Boolean)) errors.packs = 'Choose at least one pack.';
  if (!RETURN_REASONS[reason]) errors.reason = 'Choose what went wrong.';
  if (!Object.keys(errors).length && canReturn(state, order, now)) state.returns.push({ id: Math.max(0, ...state.returns.map((r) => r.id)) + 1, order: order.id, reason, note, amount: refundFor(state, order, picked), status: 'Asked', answer: '', at: now, packs: picked.flatMap((quantity, item) => quantity ? [{ item, quantity }] : []) });
  return { form: { picked, reason, note }, errors };
}

export function trackPage(form = {}, error = '') {
  return `<section class="plain narrow"><h1>Track an order</h1><p>Your order number starts with CH.</p>
<form method="post" class="form">${error ? `<p class="error" role="alert">${e(error)}</p>` : ''}<label>Order number<input name="number" value="${e(form.number)}" maxlength="9" required></label><label>Email used for the order<input name="email" type="email" value="${e(form.email)}" autocomplete="email" required></label><button class="button">Find my order</button></form></section>`;
}

/* ---------- The rules, the same as in checkout.php ---------- */
export function readForm(data, now = Date.now()) {
  const form = Object.fromEntries(Object.entries(FIELDS).map(([field, max]) => [field, String(data.get(field) ?? '').trim().slice(0, max)])), errors = {};
  form.phone = form.phone.replace(/\D/g, '').slice(-10);
  if (!form.name) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(form.email)) errors.email = 'Enter an email like name@example.com.';
  if (!/^[6-9]\d{9}$/.test(form.phone)) errors.phone = 'Enter a 10-digit mobile number.';
  if ([...form.address].length < 8) errors.address = 'Enter the house number, street and area.';
  if (!form.city) errors.city = 'Enter your city or town.';
  if (!STATES.includes(form.state)) errors.state = 'Choose your state.';
  const delivery = deliveryTo(form.pincode, now); if (typeof delivery === 'string') errors.pincode = delivery;
  if (!['cod', 'demo'].includes(form.payment)) errors.payment = 'Choose how to pay.';
  return { form, errors };
}

export function placeOrder(state, cart, form, at, number) {
  while (!number || state.orders.some((o) => o.number === number)) number = 'CH' + (1000000 + Math.floor(Math.random() * 9000000));
  const items = cart.items.map((i) => ({ product: state.products.find((p) => p.slug === i.slug).id, name: i.name, grams: i.grams, price: i.price, quantity: i.quantity }));
  const order = { id: Math.max(0, ...state.orders.map((o) => o.id)) + 1, number, ...form, items, subtotal: cart.subtotal, discount: cart.discount, delivery: cart.delivery, total: cart.total, coupon: cart.coupon, status: 'Placed', at, expected: deliveryTo(form.pincode, at).to };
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
  const pin = (() => { try { return JSON.parse(localStorage.getItem('cleanherbs-pin')) ?? ''; } catch { return ''; } })(); // the code they checked on a product page
  draft ??= { payment: 'cod', pincode: pin, state: pinStates(pin).length === 1 ? pinStates(pin)[0] : '' };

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
    bill() { // the owner opens bills from the admin demo too, so every made-up order is allowed here
      const number = new URLSearchParams(location.search).get('number'), order = store.state.orders.find((o) => o.number === number);
      if (!order?.bill) return location.replace(order && mine().includes(number) ? 'order.html?number=' + number : 'track.html');
      title('Bill ' + order.bill); main.innerHTML = billPage(store.state, order);
    },
    return(form, errors) {
      const number = new URLSearchParams(location.search).get('number'), order = store.state.orders.find((o) => o.number === number);
      if (!order || !mine().includes(number)) return location.replace('track.html');
      if (!canReturn(store.state, order, Date.now())) return location.replace('order.html?number=' + number);
      title('Return something'); main.innerHTML = returnPage(store.state, order, form, errors);
    },
    track(form, error) { title('Track an order'); main.innerHTML = trackPage(form, error); },
  };

  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-fill]')) { const { phone, ...person } = store.people[Math.floor(Math.random() * store.people.length)]; draft = { ...draft, ...person, phone: '9999999999' }; sessionStorage.setItem('checkout', JSON.stringify(draft)); views.checkout(); }
  });
  main.addEventListener('input', (event) => { if (page === 'checkout' && event.target.form?.matches('.form')) { draft = Object.fromEntries(new FormData(event.target.form)); sessionStorage.setItem('checkout', JSON.stringify(draft)); } });
  main.addEventListener('submit', (event) => {
    if (event.target.matches('[data-cart]')) return; // app.js looks after the discount code and "Order again"
    event.preventDefault(); const data = new FormData(event.target); store.load();
    if (page === 'checkout') {
      const { form, errors } = readForm(data), cart = previewCart(); draft = form; if (Object.keys(errors).length || !cart.items.length) return views.checkout(errors);
      const order = placeOrder(store.state, cart, form, Date.now()); store.save(); remember(order.number); emptyCart(); sessionStorage.removeItem('checkout');
      location.href = `order.html?number=${order.number}&new=1`;
    }
    if (page === 'order') { const order = store.state.orders.find((o) => o.number === new URLSearchParams(location.search).get('number')), done = cancelOrder(store.state, order); store.save(); views.order(); say(done ? 'Your order is cancelled.' : 'This order can no longer be cancelled.', done ? 'ok' : 'bad'); }
    if (page === 'return') {
      const order = store.state.orders.find((o) => o.number === new URLSearchParams(location.search).get('number')), { form, errors } = askReturn(store.state, order, data, Date.now());
      if (Object.keys(errors).length) { views.return(form, errors); return main.querySelector('.error').scrollIntoView({ block: 'center' }); }
      store.save(); location.href = 'order.html?number=' + order.number;
    }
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
