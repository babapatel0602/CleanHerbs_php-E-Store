// The admin area for the GitHub preview, which has no PHP or database.
// It shows the same pages as admin/*.php and does the same things, with made-up data kept in the visitor's own browser.
// tools/make-admin-demo.mjs compares every page and every action with the real admin area, and stops if they differ.

export const STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const NEEDS = { hair: 'Hair', skin: 'Skin', daily: 'Daily wellness' };
const MENU = { index: 'Overview', orders: 'Orders', returns: 'Returns', products: 'Products', reviews: 'Reviews', coupons: 'Discount codes', messages: 'Messages' };
export const RETURN_REASONS = { torn: 'The pouch arrived torn', wrong: 'I got the wrong herb', missing: 'A pouch was missing' };
const SIZES = [100, 250, 500], DAY = 864e5;
const LIMITS = { name: 120, hindi: 120, latin: 160, part: 80, short_text: 200, description: 2000, how_to_use: 2000, care: 2000, seo_title: 70, seo_text: 170, taste: 120, looks: 80, story: 5000, uses: 2000, faq: 4000, need: 10, color_field: 7, color_pigment: 7, color_ink: 7 };
const EMPTY = { name: '', hindi: '', latin: '', part: '', need: 'daily', short_text: '', description: '', how_to_use: '', care: '', seo_title: '', seo_text: '', taste: '', looks: '', story: '', uses: '', faq: '', image: '', color_field: '#D3DAB4', color_pigment: '#5F8F1F', color_ink: '#23380B', featured: 0, active: 1, sizes: {} };

/* ---------- Small helpers, the same as in includes/functions.php ---------- */
export const e = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c]);
export const lines = (text) => e(text).replace(/\r?\n/g, '<br />\n');
export const money = (amount) => { const n = Math.round(amount * 100) / 100, [whole, paise] = Math.abs(n).toFixed(2).split('.'); return (n < 0 ? '-' : '') + '₹' + (whole.length > 3 ? whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + whole.slice(-3) : whole) + (paise === '00' ? '' : '.' + paise); };
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const date = (form, at) => { const d = new Date(at), h = d.getHours(); return form.replace(/[ljMFYgia]/g, (c) => ({ l: WEEK[d.getDay()], j: d.getDate(), M: MONTHS[d.getMonth()].slice(0, 3), F: MONTHS[d.getMonth()], Y: d.getFullYear(), g: h % 12 || 12, i: String(d.getMinutes()).padStart(2, '0'), a: h < 12 ? 'am' : 'pm' })[c]); };
const midnight = (at, back) => { const d = new Date(at); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - back); return d.getTime(); };
const tag = (status) => `<span class="tag ${status.toLowerCase()}">${status}</span>`;
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);
const paidFor = (o) => o.total - (o.refunded ?? 0); // what the shop keeps
/** "Rose petal 100 g, 2 packs" for every pack of a return */
export const returnPacks = (order, packs) => packs.map(({ item, quantity }) => `${order.items[item].name} ${order.items[item].grams} g, ${quantity} ${quantity === 1 ? 'pack' : 'packs'}`).join('; ');
const newest = (a, b) => b.at - a.at || b.id - a.id;
const sizesOf = (p) => SIZES.filter((grams) => p.sizes[grams]).map((grams) => ({ grams, ...p.sizes[grams] }));
const picture = (p) => p.picture ?? (p.image ? '../assets/img/products/' + e(p.image) : '../assets/img/no-image.svg');
const link = (change) => 'orders.html?' + new URLSearchParams(Object.entries(change).filter(([, value]) => value)).toString();

/* ---------- Delivery dates, the same as in includes/delivery.php ---------- */
const SHOP_PIN = '411001', SHOP_STATE = 'Maharashtra', PACK_UNTIL = 14;
const PIN_STATES = Object.fromEntries(Object.entries({ 'Delhi': '11', 'Haryana': '12 13', 'Punjab': '14 15', 'Chandigarh|Punjab': '16', 'Himachal Pradesh': '17', 'Jammu and Kashmir': '18 19', 'Ladakh': '194', 'Uttar Pradesh': '20 21 22 23 25 27 28', 'Uttar Pradesh|Uttarakhand': '24 26', 'Rajasthan': '30 31 32 33 34', 'Gujarat': '36 37 38 39', 'Gujarat|Dadra and Nagar Haveli and Daman and Diu': '396', 'Maharashtra': '40 41 42 43 44', 'Goa': '403', 'Madhya Pradesh': '45 46 47 48', 'Chhattisgarh': '49', 'Telangana': '50', 'Andhra Pradesh': '51 52 53', 'Karnataka': '56 57 58 59', 'Tamil Nadu': '60 61 62 63 64', 'Puducherry|Tamil Nadu': '605', 'Kerala': '67 68 69', 'Lakshadweep': '68255', 'West Bengal': '70 71 72 73 74', 'Sikkim': '737', 'Andaman and Nicobar Islands': '744', 'Odisha': '75 76 77', 'Assam': '78', 'Arunachal Pradesh': '790 791 792', 'Meghalaya': '793 794', 'Manipur': '795', 'Mizoram': '796', 'Nagaland': '797 798', 'Tripura': '799', 'Bihar': '80 84', 'Bihar|Jharkhand': '81 82 85', 'Jharkhand': '83' }).flatMap(([states, codes]) => codes.split(' ').map((code) => [code, states.split('|')])));
const SLOW_STATES = ['Jammu and Kashmir', 'Ladakh', 'Sikkim', 'Assam', 'Arunachal Pradesh', 'Meghalaya', 'Manipur', 'Mizoram', 'Nagaland', 'Tripura', 'Andaman and Nicobar Islands', 'Lakshadweep'];
export const pinStates = (pin) => PIN_STATES[pin.slice(0, 5)] ?? PIN_STATES[pin.slice(0, 3)] ?? PIN_STATES[pin.slice(0, 2)] ?? [];
const dayOff = (d) => d.getDay() === 0 || ['26-1', '15-8', '2-10'].includes(`${d.getDate()}-${d.getMonth() + 1}`);
const workingDaysLater = (day, count) => { const d = new Date(day); while (count > 0) { d.setDate(d.getDate() + 1); if (!dayOff(d)) count--; } return d.getTime(); };

/** Where and when a parcel arrives. Or a sentence that says what is wrong with the PIN code. */
export function deliveryTo(pin, now) {
  if (!/^[1-9]\d{5}$/.test(pin)) return 'Enter a 6-digit PIN code.';
  if (pin[0] === '9') return 'We cannot deliver to army post offices yet.';
  const states = pinStates(pin); if (!states.length) return 'We do not know this PIN code. Please check it.';
  const [least, most] = pin.slice(0, 3) === SHOP_PIN.slice(0, 3) ? [1, 2] : states.includes(SHOP_STATE) ? [2, 3] : states.some((state) => SLOW_STATES.includes(state)) ? [6, 9] : pin[0] === SHOP_PIN[0] ? [3, 4] : [4, 6];
  let packed = midnight(now, 0); if (new Date(now).getHours() >= PACK_UNTIL || dayOff(new Date(packed))) packed = workingDaysLater(packed, 1);
  return { states, from: workingDaysLater(packed, least), to: workingDaysLater(packed, most) };
}
export const deliveryWords = ({ states, from, to }) => `Arrives in ${states.join(' or ')} between ${date('l j F', from)} and ${date('l j F', to)}. You can pay on delivery.`;
export const onTheWay = (order) => ['Placed', 'Packed', 'Shipped'].includes(order.status);
export const isLate = (order, now) => onTheWay(order) && order.expected < midnight(now, 0);

/* ---------- The pages ---------- */
export function menu(state, page) {
  const here = { order: 'orders', product: 'products' }[page] ?? page;
  const waiting = { orders: state.orders.filter((o) => o.status === 'Placed').length, returns: state.returns.filter((r) => ['Asked', 'Approved'].includes(r.status)).length, reviews: state.reviews.filter((r) => r.status === 'waiting').length, messages: state.messages.filter((m) => !m.done).length };
  return Object.entries(MENU).map(([file, label]) => `<a href="${file}.html"${file === here ? ' aria-current="page"' : ''}>${label}${waiting[file] ? `<b>${waiting[file]}</b>` : ''}</a>`).join('');
}

const pages = {
  index(state, query, now) {
    const paid = state.orders.filter((o) => o.status !== 'Cancelled'), month = paid.filter((o) => o.at > now - 30 * DAY), sales = sum(month, paidFor);
    const days = Array.from({ length: 14 }, (_, i) => { const from = midnight(now, 13 - i), to = midnight(now, 12 - i); return { at: from, sales: sum(paid.filter((o) => o.at >= from && o.at < to), paidFor) }; });
    const top = Math.max(1, ...days.map((d) => d.sales)), high = money(top === 1 ? 0 : top), best = {};
    for (const item of paid.flatMap((o) => o.items)) { const colour = state.products.find((p) => p.id === item.product)?.color_pigment, row = best[item.name + colour] ??= { name: item.name, colour, packs: 0, sales: 0 }; row.packs += item.quantity; row.sales += item.quantity * item.price; }
    const low = state.products.filter((p) => p.active).flatMap((p) => sizesOf(p).filter((s) => s.stock <= 5).map((s) => ({ ...s, id: p.id, name: p.name }))).sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name) || a.grams - b.grams).slice(0, 8);
    return ['Overview', `<h1>Overview</h1>
<dl class="figures"><div><dt>Sales, last 30 days</dt><dd>${money(sales)}</dd></div><div><dt>Orders, last 30 days</dt><dd>${month.length}</dd></div><div><dt>Average order</dt><dd>${money(Math.round(month.length ? sales / month.length : 0))}</dd></div><div><dt>Customers so far</dt><dd>${new Set(state.orders.map((o) => o.email)).size}</dd></div></dl>
<section><h2>Sales each day, last 14 days</h2>
  <div class="bars" role="img" aria-label="Sales each day. Highest day: ${high}">${days.map((d) => `<div title="${date('j M', d.at)}: ${money(d.sales)}"><i style="height:${Math.round(d.sales / top * 1000) / 10}%"></i><span>${date('j', d.at)}</span></div>`).join('')}</div>
  <p class="soft">Highest day: ${high}</p></section>
<div class="cols">
  <section><h2>Best sellers</h2><ul class="rows">${Object.values(best).sort((a, b) => b.sales - a.sales).slice(0, 5).map((row) => `<li><span><i class="dot" style="background:${e(row.colour ?? '#999')}"></i>${e(row.name)}</span><span>${row.packs} sold</span><b>${money(row.sales)}</b></li>`).join('')}</ul></section>
  <section><h2>Running low</h2>${low.length ? '' : '<p class="soft">Everything has more than 5 in stock.</p>'}<ul class="rows">${low.map((row) => `<li><a href="product.html?id=${row.id}">${e(row.name)}, ${row.grams} g</a><b>${row.stock ? row.stock + ' left' : 'Sold out'}</b></li>`).join('')}</ul></section>
</div>
<section><h2>Latest orders</h2><div class="scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th class="num">Total</th></tr></thead><tbody>${[...state.orders].sort(newest).slice(0, 6).map((o) => `<tr><td><a href="order.html?id=${o.id}">${o.number}</a></td><td>${e(o.name)}</td><td>${date('j M, g:i a', o.at)}</td><td>${tag(o.status)}</td><td class="num">${money(o.total)}</td></tr>`).join('')}</tbody></table></div></section>`];
  },

  orders(state, query, now) {
    const status = STATUSES.includes(query.get('status')) ? query.get('status') : '', q = (query.get('q') ?? '').trim(), find = q.toLowerCase(), per = 30;
    const found = state.orders.filter((o) => (!status || o.status === status) && [o.number, o.name, o.email, o.phone].some((text) => text.toLowerCase().includes(find))).sort(newest);
    const sheet = Math.max(1, Math.min(parseInt(query.get('page')) || 1, Math.max(1, Math.ceil(found.length / per)))), rows = found.slice((sheet - 1) * per, sheet * per);
    const tab = (name, label) => `<a href="${e(link({ status: name, q }))}"${name === status ? ' aria-current="true"' : ''}>${label}</a>`;
    return ['Orders', `<h1>Orders</h1>
<div class="tools"><nav class="tabs" aria-label="Status">${tab('', 'All')}${STATUSES.map((name) => tab(name, name)).join('')}</nav>
<form><input type="hidden" name="status" value="${status}"><input type="search" name="q" value="${e(q)}" placeholder="Order, name, email or phone" aria-label="Search orders"></form></div>
${!rows.length ? '<p class="soft">No orders here.</p>' : `<div class="scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Date</th><th>Status</th><th class="num">Total</th></tr></thead><tbody>${rows.map((o) => `<tr><td><a href="order.html?id=${o.id}">${o.number}</a></td><td>${e(o.name)}</td><td>${e(o.city)}</td><td>${date('j M Y', o.at)}</td><td>${tag(o.status)}${isLate(o, now) ? ' ' + tag('Late') : ''}</td><td class="num">${money(o.total)}</td></tr>`).join('')}</tbody></table></div>
<p class="pages">${sheet > 1 ? `<a href="${e(link({ status, q, page: sheet - 1 }))}">Newer</a>` : ''} ${sheet * per < found.length ? `<a href="${e(link({ status, q, page: sheet + 1 }))}">Older</a>` : ''}</p>`}`];
  },

  order(state, query, now) {
    const o = state.orders.find((x) => x.id === Number(query.get('id'))); if (!o) return null; const back = state.returns.find((r) => r.order === o.id);
    return ['Order ' + o.number, `<p><a href="orders.html">All orders</a></p><h1>${o.number} ${tag(o.status)}${isLate(o, now) ? ' ' + tag('Late') : ''}</h1>
<div class="cols wide-left"><section><h2>Packs</h2><table><thead><tr><th>Herb</th><th>Size</th><th>Price</th><th>Packs</th><th class="num">Total</th></tr></thead><tbody>${o.items.map((i) => `<tr><td>${e(i.name)}</td><td>${i.grams} g</td><td>${money(i.price)}</td><td>${i.quantity}</td><td class="num">${money(i.price * i.quantity)}</td></tr>`).join('')}</tbody>
<tfoot><tr><td colspan="4">Items</td><td class="num">${money(o.subtotal)}</td></tr>${o.discount > 0 ? `<tr><td colspan="4">Discount, ${e(o.coupon)}</td><td class="num">${money(-o.discount)}</td></tr>` : ''}<tr><td colspan="4">Delivery</td><td class="num">${money(o.delivery)}</td></tr><tr><th colspan="4">Total</th><th class="num">${money(o.total)}</th></tr>${o.refunded > 0 ? `<tr><td colspan="4">Refunded</td><td class="num">${money(-o.refunded)}</td></tr>` : ''}</tfoot></table></section>
<section>${o.status !== 'Cancelled' ? `<h2>Status</h2><form method="post" class="inline"><select name="status" aria-label="Status">${STATUSES.map((name) => `<option${name === o.status ? ' selected' : ''}>${name}</option>`).join('')}</select><button class="button">Save</button></form>` : ''}
<h2>Deliver to</h2><p>${e(o.name)}<br>${e(o.address)}<br>${e(o.city)}, ${e(o.state)} ${o.pincode}</p><p>${e(o.phone)}<br>${e(o.email)}</p>${o.note ? `<h2>Note</h2><p>${e(o.note)}</p>` : ''}<h2>Payment</h2><p>${o.payment === 'cod' ? 'Cash on delivery' : 'Online payment (demo)'}</p>${o.bill || o.status !== 'Cancelled' ? `<h2>GST bill</h2><p>${o.bill ? `<a href="../bill.html?number=${o.number}">${o.bill}</a>` : 'It is made when you mark the order as packed.'}</p>` : ''}${back ? `<h2>Return</h2><p><a href="returns.html">${money(back.amount)}</a> ${tag(back.status)}</p>` : ''}<p class="soft">Placed ${date('j F Y, g:i a', o.at)}. Promised by ${date('j F Y', o.expected)}</p></section></div>`];
  },

  returns(state) {
    const turn = ['Asked', 'Approved', 'Refunded', 'Refused'], list = [...state.returns].sort((a, b) => turn.indexOf(a.status) - turn.indexOf(b.status) || b.id - a.id);
    return ['Returns', `<h1>Returns</h1>${list.length ? '' : '<p class="soft">When a customer asks to return something, it shows here.</p>'}${list.map((r) => {
      const o = state.orders.find((x) => x.id === r.order), id = `<input type="hidden" name="id" value="${r.id}">`;
      return `<article class="item"><div><p><b><a href="order.html?id=${o.id}">${o.number}</a>, ${e(o.name)}</b> ${tag(r.status)}</p>
<p>${RETURN_REASONS[r.reason]}: ${e(returnPacks(o, r.packs))}.</p>${r.note ? `<p>“${lines(r.note)}”</p>` : ''}${r.answer ? `<p>Your message: ${lines(r.answer)}</p>` : ''}
<p class="soft">Asked on ${date('j M Y', r.at)}. Refund ${money(r.amount)}${r.refundedAt ? ', paid on ' + date('j M Y', r.refundedAt) : ''}. ${o.payment === 'cod' ? 'They paid cash on delivery.' : 'They paid online (demo).'}</p></div>
${r.status === 'Asked' ? `<form method="post" class="answer">${id}<label>Message to the customer<textarea name="answer" rows="2" maxlength="500"></textarea></label><div class="inline"><button class="button" name="status" value="Approved">Approve</button><button class="button outline" name="status" value="Refused">Refuse</button></div></form>` : r.status === 'Approved' ? `<form method="post" class="answer">${id}<div class="checks"><label><input type="checkbox" name="restock"${r.reason === 'wrong' ? ' checked' : ''}>Put the packs back on sale</label></div><button class="button" name="status" value="Refunded">Mark ${money(r.amount)} as refunded</button></form>` : ''}</article>`;
    }).join('')}`];
  },

  products(state) {
    return ['Products', `<div class="tools"><h1>Products</h1><a class="button" href="product.html">Add a product</a></div>
<div class="scroll"><table><thead><tr><th>Herb</th><th>Need</th><th>From</th><th>In stock</th><th>Shown</th><th></th></tr></thead><tbody>${[...state.products].sort((a, b) => b.active - a.active || a.name.localeCompare(b.name)).map((p) => `<tr><td><span class="thumb" style="background:${e(p.color_field)}"><img src="${picture(p)}" alt=""></span>${e(p.name)}</td><td>${NEEDS[p.need]}</td><td>${money(Math.min(...sizesOf(p).map((s) => s.price)))}</td><td>${sum(sizesOf(p), (s) => s.stock)}</td><td>${p.active ? 'Yes' : 'Hidden'}</td><td class="num"><a href="product.html?id=${p.id}">Edit</a></td></tr>`).join('')}</tbody></table></div>`];
  },

  product(state, query, now, draft) {
    const id = Number(query.get('id')) || 0, saved = id ? state.products.find((x) => x.id === id) : EMPTY; if (!saved) return null;
    const p = draft?.product ?? saved, shown = (value) => typeof value === 'number' ? value.toFixed(2) : value ?? '';
    const text = (name, label, more = '') => `<label>${label}<input name="${name}" value="${e(p[name])}" ${more}></label>`, area = (name, label, rows = 3) => `<label>${label}<textarea name="${name}" rows="${rows}">${e(p[name])}</textarea></label>`;
    return [id ? 'Edit ' + p.name : 'Add a product', `<p><a href="products.html">All products</a></p><h1>${id ? e(p.name) : 'Add a product'}</h1>
${(draft?.errors ?? []).map((error) => `<p class="note bad" role="alert">${e(error)}</p>`).join('')}
<form method="post" enctype="multipart/form-data" class="form">
  <div class="two">${text('name', 'Name', 'maxlength="120" required')}${text('hindi', 'Name in Hindi', 'maxlength="120" lang="hi"')}${text('latin', 'Plant name', 'maxlength="160"')}${text('part', 'Part used, such as leaf or root', 'maxlength="80"')}</div>
  <label>Need<select name="need">${Object.entries(NEEDS).map(([key, label]) => `<option value="${key}"${key === p.need ? ' selected' : ''}>${label}</option>`).join('')}</select></label>
  ${text('short_text', 'Short line for the shop page', 'maxlength="200" required')}${area('description', 'Description')}${area('how_to_use', 'How to use it')}${area('care', 'Good to know, including who should avoid it')}
  <div class="two">${text('taste', 'Taste and smell', 'maxlength="120"')}${text('looks', 'Colour, in words', 'maxlength="80"')}</div>
  ${area('story', 'About this herb. Leave an empty line between paragraphs', 9)}${area('uses', 'Ways to use it, one per line, like this: Dal: Stir in a teaspoon at the end', 5)}${area('faq', 'Questions, one per line, like this: Can I cook it?|Yes, but add it near the end', 6)}
  ${text('seo_title', 'Title for Google, up to 60 letters', 'maxlength="70"')}${text('seo_text', 'Description for Google, 120 to 160 letters', 'maxlength="170"')}
  <fieldset><legend>Packs. Leave the price empty for a size you do not sell.</legend><table><thead><tr><th>Size</th><th>Price (₹)</th><th>Stock</th></tr></thead><tbody>${SIZES.map((grams) => `<tr><td>${grams} g</td><td><input name="price[${grams}]" type="number" step="0.01" min="1" value="${e(shown(p.sizes[grams]?.price))}" aria-label="Price for ${grams} g"></td><td><input name="stock[${grams}]" type="number" min="0" value="${p.sizes[grams]?.stock ?? 0}" aria-label="Stock for ${grams} g"></td></tr>`).join('')}</tbody></table></fieldset>
  <div class="two"><div><label>Picture, square works best<input type="file" name="picture" accept="image/jpeg,image/png,image/webp"></label>${p.image || p.picture ? `<img class="preview" src="${picture(p)}" alt="Current picture">` : ''}</div>
  <fieldset class="colours"><legend>Colours</legend><label><input type="color" name="color_field" value="${e(p.color_field)}">Page background, same as the picture’s background</label><label><input type="color" name="color_pigment" value="${e(p.color_pigment)}">Powder</label><label><input type="color" name="color_ink" value="${e(p.color_ink)}">Text, dark</label></fieldset></div>
  <div class="checks"><label><input type="checkbox" name="active"${p.active ? ' checked' : ''}>Show in the shop</label><label><input type="checkbox" name="featured"${p.featured ? ' checked' : ''}>Show on the home page</label></div>
  <div><button class="button">Save product</button></div></form>`];
  },

  coupons(state) {
    const list = [...state.coupons].sort((a, b) => b.active - a.active || a.code.localeCompare(b.code));
    return ['Discount codes', `<h1>Discount codes</h1>
<div class="scroll"><table><thead><tr><th>Code</th><th>Takes off</th><th>Smallest cart</th><th>Used</th><th>On</th><th></th></tr></thead><tbody>${list.map((c) => `<tr><td><b>${e(c.code)}</b></td><td>${c.kind === 'percent' ? c.amount + '%' : money(c.amount)}</td><td>${money(c.min_total)}</td><td>${state.orders.filter((o) => o.coupon === c.code).length}</td><td>${c.active ? 'Yes' : 'No'}</td><td class="num"><form method="post"><input type="hidden" name="do" value="switch"><input type="hidden" name="code" value="${e(c.code)}"><button class="text">${c.active ? 'Turn off' : 'Turn on'}</button></form></td></tr>`).join('')}</tbody></table></div>
<section><h2>Add a code</h2><form method="post" class="form"><div class="two"><label>Code<input name="code" maxlength="30" required></label><label>Type<select name="kind"><option value="percent">Percent off</option><option value="flat">Rupees off</option></select></label><label>Amount<input name="amount" type="number" step="0.01" min="1" required></label><label>Smallest cart total (₹)<input name="min_total" type="number" step="1" min="0" value="0"></label></div><div><button class="button">Add code</button></div></form></section>`];
  },

  reviews(state) {
    const list = [...state.reviews].sort((a, b) => (b.status === 'waiting') - (a.status === 'waiting') || b.id - a.id);
    return ['Reviews', `<h1>Reviews</h1>${list.map((r) => `<article class="item"><div><b>${e(state.products.find((p) => p.id === r.product).name)}, ${r.rating} out of 5</b><p>${lines(r.body)}</p><p class="soft">${e(r.who)}, ${date('j M Y', r.at)}. ${{ waiting: 'Waiting for you', shown: 'Shown', hidden: 'Hidden' }[r.status]}</p></div><form method="post" class="inline"><input type="hidden" name="id" value="${r.id}">${r.status !== 'shown' ? '<button class="button" name="status" value="shown">Show</button>' : ''}${r.status !== 'hidden' ? '<button class="button outline" name="status" value="hidden">Hide</button>' : ''}</form></article>`).join('')}`];
  },

  messages(state) {
    const list = [...state.messages].sort((a, b) => a.done - b.done || b.id - a.id);
    return ['Messages', `<h1>Messages</h1>${list.map((m) => `<article class="item${m.done ? ' done' : ''}"><div><b>${e(m.name)}</b>, <a href="mailto:${e(m.email)}">${e(m.email)}</a><p>${lines(m.body)}</p><p class="soft">${date('j M Y, g:i a', m.at)}</p></div><form method="post"><input type="hidden" name="id" value="${m.id}"><button class="button outline">${m.done ? 'Mark as open' : 'Mark as done'}</button></form></article>`).join('')}`];
  },
};

/** One page as [title, html], or null if that order or product does not exist. Messages to the owner come first, once. */
export function render(page, query, state, now, draft) {
  const made = pages[page]?.(state, query, now, draft); if (!made) return null;
  const notes = state.flash.splice(0).map((f) => `<p class="note ${f.kind}" role="status">${e(f.text)}</p>`).join('');
  return [made[0], notes + made[1]];
}

/* ---------- The actions. Each one changes the data and says which page comes next ---------- */
export const moveStock = (state, order, way) => { for (const item of order.items) { const size = state.products.find((p) => p.id === item.product)?.sizes[item.grams]; if (size) size.stock += way * item.quantity; } };

/** Gives an order the next bill number of this financial year, like give_bill() in includes/bill.php. */
function giveBill(state, order, at) {
  if (order.bill) return;
  const day = new Date(at), year = day.getFullYear() - (day.getMonth() < 3 ? 1 : 0), start = `CH/${String(year).slice(-2)}-${String(year + 1).slice(-2)}/`;
  const last = Math.max(0, ...state.orders.filter((o) => o.bill?.startsWith(start)).map((o) => Number(o.bill.slice(-5))));
  order.bill = start + String(last + 1).padStart(5, '0'); order.billedAt = at;
}

export function act(page, query, form, state, now = Date.now()) {
  const say = (text, kind = 'ok') => state.flash.push({ text, kind }), get = (key, max = 255) => String(form.get(key) ?? '').trim().slice(0, max);
  if (page === 'order') {
    const order = state.orders.find((o) => o.id === Number(query.get('id'))), next = get('status');
    if (order.status === 'Cancelled') say('A cancelled order cannot be changed, because its stock has gone back on sale.', 'bad');
    else if (next === 'Cancelled' && state.returns.some((r) => r.order === order.id)) say('This order has a return, so it cannot be cancelled.', 'bad');
    else if (STATUSES.includes(next) && next !== order.status) { order.status = next; if (next === 'Delivered') order.deliveredAt ??= now; if (next === 'Cancelled') moveStock(state, order, 1); if (['Packed', 'Shipped', 'Delivered'].includes(next)) giveBill(state, order, now); say(`Order marked as ${next.toLowerCase()}.`); }
    return { to: 'order.html?id=' + order.id };
  }
  if (page === 'returns') {
    const r = state.returns.find((x) => x.id === Number(get('id'))), next = get('status'), answer = get('answer', 500), order = r && state.orders.find((o) => o.id === r.order);
    if (r?.status === 'Asked' && next === 'Refused' && !answer) say('Write a message, so the customer knows why.', 'bad');
    else if (r?.status === 'Asked' && ['Approved', 'Refused'].includes(next)) { Object.assign(r, { status: next, answer, answeredAt: now }); say(next === 'Approved' ? 'The return is approved. Refund it when the packs are back.' : 'The return is refused, and the customer can read your message.'); }
    else if (r?.status === 'Approved' && next === 'Refunded') {
      Object.assign(r, { status: next, refundedAt: now }); order.refunded = r.amount; const restock = form.has('restock');
      if (restock) moveStock(state, { items: r.packs.map(({ item, quantity }) => ({ ...order.items[item], quantity })) }, 1);
      say(`${money(r.amount)} is marked as refunded.${restock ? ' The packs are back on sale.' : ''}`);
    }
    return { to: 'returns.html' };
  }
  if (page === 'reviews') {
    const review = state.reviews.find((r) => r.id === Number(get('id'))), next = get('status');
    if (review && ['shown', 'hidden'].includes(next)) { review.status = next; say(next === 'shown' ? 'The review is on the product page.' : 'The review is hidden.'); }
    return { to: 'reviews.html' };
  }
  if (page === 'messages') { const message = state.messages.find((m) => m.id === Number(get('id'))); if (message) message.done = 1 - message.done; return { to: 'messages.html' }; }
  if (page === 'coupons') {
    const code = get('code', 30).toUpperCase(), known = state.coupons.find((c) => c.code === code);
    if (get('do') === 'switch') { if (known) known.active = 1 - known.active; return { to: 'coupons.html' }; }
    const kind = get('kind') === 'flat' ? 'flat' : 'percent', amount = parseFloat(get('amount')) || 0;
    if (!/^[A-Z0-9]{3,30}$/.test(code) || amount <= 0 || (kind === 'percent' && amount > 90)) say('Use 3 or more letters or numbers for the code. A percentage can be 90 at most.', 'bad');
    else if (known) say('That code already exists.', 'bad');
    else { state.coupons.push({ code, kind, amount, min_total: Math.max(0, parseFloat(get('min_total')) || 0), active: 1 }); say(code + ' is ready to use.'); }
    return { to: 'coupons.html' };
  }
  if (page === 'product') {
    const id = Number(query.get('id')) || 0, before = id ? state.products.find((p) => p.id === id) : EMPTY, p = { ...before, sizes: {} }, errors = [];
    for (const [field, max] of Object.entries(LIMITS)) p[field] = get(field, max);
    p.featured = form.has('featured') ? 1 : 0; p.active = form.has('active') ? 1 : 0;
    for (const [field, what] of Object.entries({ name: 'a name', short_text: 'a short line', description: 'a description', how_to_use: 'how to use it' })) if (!p[field]) errors.push(`Enter ${what}.`);
    if (!NEEDS[p.need]) errors.push('Choose a need.');
    for (const field of ['color_field', 'color_pigment', 'color_ink']) if (!/^#[0-9a-f]{6}$/i.test(p[field])) errors.push('Choose valid colours.');
    for (const grams of SIZES) {
      const price = get(`price[${grams}]`), stock = parseInt(get(`stock[${grams}]`)) || 0; if (price === '') continue;
      const wrong = !(Number(price) > 0) || Number(price) > 99999 || stock < 0;
      if (wrong) errors.push(`Check the price and stock for ${grams} g.`);
      p.sizes[grams] = { price, stock };
    }
    if (!Object.keys(p.sizes).length) errors.push('Give a price for at least one pack size.');
    if (errors.length) return { draft: { product: p, errors } };
    for (const size of Object.values(p.sizes)) size.price = Math.round(Number(size.price) * 100) / 100;
    if (form.picture) p.picture = form.picture;
    if (id) Object.assign(before, p); else state.products.push({ ...p, id: Math.max(...state.products.map((x) => x.id)) + 1 });
    say(p.name + ' is saved.');
    return { to: 'products.html' };
  }
  return { to: page + '.html' };
}

/* ---------- Made-up orders. The same rules for discounts and delivery as the real checkout ---------- */
const LIKED = { 2: 10, 1: 9, 7: 8, 3: 7, 6: 6, 9: 6, 10: 5, 8: 5, 11: 4, 4: 4, 5: 3, 12: 1 }; // product number: how popular it is

export function makeOrder(state, person, random, at, more = {}) {
  const shelf = state.products.filter((p) => p.active && sizesOf(p).length), items = [], packs = 1 + Math.floor(random() ** 1.6 * 4);
  while (items.length < Math.min(packs, shelf.length)) {
    let pick = random() * sum(shelf, (p) => LIKED[p.id] ?? 3); const p = shelf.find((x) => (pick -= LIKED[x.id] ?? 3) <= 0) ?? shelf[0]; if (items.some((i) => i.product === p.id)) continue;
    const sizes = sizesOf(p), size = sizes[Math.min(sizes.length - 1, Math.floor(random() ** 2.4 * 3))]; items.push({ product: p.id, name: p.name, grams: size.grams, price: size.price, quantity: random() < .8 ? 1 : 2 });
  }
  const subtotal = sum(items, (i) => i.price * i.quantity), fits = state.coupons.filter((c) => c.active && c.min_total <= subtotal), code = random() < .3 ? fits[Math.floor(random() * fits.length)] : null;
  const discount = code ? Math.round((code.kind === 'percent' ? subtotal * code.amount / 100 : Math.min(code.amount, subtotal)) * 100) / 100 : 0, after = subtotal - discount, delivery = after >= 499 ? 0 : 49;
  let number; do number = 'CH' + (1000000 + Math.floor(random() * 8999999)); while (state.orders.some((o) => o.number === number));
  const order = { id: Math.max(0, ...state.orders.map((o) => o.id)) + 1, number, ...person, note: '', payment: random() < .62 ? 'cod' : 'demo', items, subtotal, discount, delivery, total: after + delivery, coupon: code?.code ?? null, status: 'Placed', at, expected: deliveryTo(person.pincode, at).to, ...more.order };
  state.orders.push(order);
  return order;
}

/** A fresh set of data. Every time is stored as "so long ago", so the demo never looks old. */
export function fresh(data, now) {
  const state = structuredClone(data); state.flash = []; state.done = {}; state.started = now;
  for (const list of [state.orders, state.reviews, state.messages]) for (const item of list) { item.at = now - item.ago * 6e4; delete item.ago; }
  const ago = (item, key) => { if (item[key + 'Ago'] !== undefined) { item[key + 'At'] = now - item[key + 'Ago'] * 6e4; delete item[key + 'Ago']; } };
  for (const r of state.returns) { r.at = now - r.ago * 6e4; delete r.ago; ago(r, 'answered'); ago(r, 'refunded'); }
  for (const o of state.orders) o.expected = deliveryTo(o.pincode, o.at).to;
  for (const o of state.orders) if (o.status === 'Delivered') o.deliveredAt = Math.floor((o.at + 4.2 * DAY) / 1000) * 1000;
  const packed = state.orders.filter((o) => ['Packed', 'Shipped', 'Delivered'].includes(o.status)).map((o) => [o, o.at + Math.min(DAY, (now - o.at) / 2)]).sort((a, b) => a[1] - b[1]);
  for (const [order, at] of packed) giveBill(state, order, Math.floor(at / 1000) * 1000);
  return state;
}

/* ---------- In the browser ---------- */
const TASKS = { pack: 'Press “Send a test order”, or <a href="../shop.html">buy something in the shop</a>. Open the order and mark it as Packed.', review: 'Open <a href="reviews.html">Reviews</a> and show one that is waiting.', price: 'Open <a href="products.html">Products</a> and change a price. The shop changes too.', code: 'Make a new <a href="coupons.html">discount code</a>, then use it in the shop.' };

/** Loads the made-up data. A weak connection gets three more tries. */
async function loadData(tries = 3) {
  try { return (await import('./data.js' + (tries < 3 ? '?again=' + tries : ''))).default; } catch (problem) { if (!tries) throw problem; await new Promise((run) => setTimeout(run, 900)); return loadData(tries - 1); }
}

/** The data that the admin demo and the test checkout share. It lives only in this browser. */
export async function openStore() {
  const data = await loadData(), KEY = 'cleanherbs-admin';
  const store = {
    people: data.people,
    load() {
      try { store.state = JSON.parse(localStorage.getItem(KEY)) ?? store.state; } catch {}
      if (!store.state?.orders || Date.now() - store.state.started > DAY || store.state.version !== data.version) store.reset(); // a new day starts with new data
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(store.state)); } catch {} },
    reset() { store.state = fresh(data, Date.now()); store.save(); },
    watch(run) { addEventListener('storage', (event) => { if (event.key === KEY && event.newValue) { const before = store.state; store.load(); run(before); } }); }, // changes made in another tab
  };
  store.load(); store.save();
  return store;
}

async function begin() {
  const store = await openStore(), main = document.querySelector('main'), nav = document.querySelector('aside nav');
  let { state } = store;
  const { save } = store;
  const page = () => location.pathname.split('/').pop().replace('.html', '') || 'index', query = () => new URLSearchParams(location.search);

  function guide() {
    if (page() !== 'index' || state.closed) return '';
    const all = Object.keys(TASKS).every((key) => state.done[key]);
    return `<section class="try"><div><h2>${all ? 'All four done. That is a normal morning for a shop owner.' : 'Try running the shop'}</h2><button type="button" class="text" data-close>Hide this</button></div><ol>${Object.entries(TASKS).map(([key, text]) => `<li${state.done[key] ? ' class="ticked"' : ''}><span>${text}${state.done[key] ? ' <b>Done</b>' : ''}</span></li>`).join('')}</ol></section>`;
  }
  function show(draft, number) {
    let made = render(page(), query(), state, Date.now(), draft);
    if (!made) { state.flash.push({ text: page() === 'order' ? 'That order does not exist.' : 'That product does not exist.', kind: 'bad' }); return go(page() === 'order' ? 'orders.html' : 'products.html'); }
    document.title = made[0] + ' | Clean Herbs admin'; main.innerHTML = guide() + made[1]; nav.innerHTML = menu(state, page()); save();
    if (number) [...main.querySelectorAll('tbody tr')].find((row) => row.cells[0].textContent === number)?.classList.add('fresh');
  }
  function go(to, number) { history.pushState(null, '', to); show(null, number); scrollTo(0, 0); main.focus({ preventScroll: true }); }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button'), a = event.target.closest('a[href]');
    if (button?.matches('[data-new]')) {
      const order = makeOrder(state, store.people[Math.floor(Math.random() * store.people.length)], Math.random, Date.now()); moveStock(state, order, -1);
      state.flash.push({ text: `New order ${order.number} from ${order.name}, ${money(order.total)}.`, kind: 'ok' }); go('orders.html', order.number);
    }
    if (button?.matches('[data-reset]')) { store.reset(); ({ state } = store); state.flash.push({ text: 'Everything is back to how it started.', kind: 'ok' }); go('index.html'); }
    if (button?.matches('[data-close]')) { state.closed = true; show(); }
    if (button?.matches('[data-leave]')) location.href = '../index.html';
    if (!a || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (a.protocol === 'mailto:') { event.preventDefault(); state.flash.push({ text: 'In the real admin area this opens your email app. The address here is made up.', kind: 'ok' }); show(); scrollTo(0, 0); }
    else if (/^(index|orders?|returns|products?|coupons|reviews|messages)\.html/.test(a.getAttribute('href'))) { event.preventDefault(); go(a.getAttribute('href')); }
  });
  document.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.target, event.submitter), was = page(), first = JSON.stringify(state.products.map((p) => sizesOf(p).map((s) => s.price)));
    if (event.target.method !== 'post') return go(link(Object.fromEntries(form)));
    const file = form.get('picture');
    if (file?.size) try { // draw the picture small, and keep it in the browser
      const drawn = await createImageBitmap(file), side = Math.min(drawn.width, drawn.height), box = Object.assign(document.createElement('canvas'), { width: 320, height: 320 });
      box.getContext('2d').drawImage(drawn, (drawn.width - side) / 2, (drawn.height - side) / 2, side, side, 0, 0, 320, 320); form.picture = box.toDataURL('image/webp', .8);
    } catch { state.flash.push({ text: 'Please choose a JPG, PNG or WebP picture.', kind: 'bad' }); return show(); }
    const waiting = state.reviews.filter((r) => r.status === 'waiting').length, codes = state.coupons.length, { to, draft } = act(was, query(), form, state);
    if (was === 'order' && form.get('status') === 'Packed') state.done.pack = true;
    if (state.reviews.filter((r) => r.status === 'waiting').length < waiting) state.done.review = true;
    if (state.coupons.length > codes) state.done.code = true;
    if (was === 'product' && !draft && JSON.stringify(state.products.map((p) => sizesOf(p).map((s) => s.price))) !== first) state.done.price = true;
    if (draft) { show(draft); scrollTo(0, 0); } else go(to);
  });
  addEventListener('popstate', () => show());
  store.watch((before) => { // a customer did something in another tab
    ({ state } = store);
    const news = state.orders.filter((o) => !before.orders.some((x) => x.id === o.id)), gone = state.orders.filter((o) => o.status === 'Cancelled' && before.orders.some((x) => x.id === o.id && x.status !== 'Cancelled'));
    for (const o of news) state.flash.push({ text: `New order ${o.number} from ${o.name}, ${money(o.total)}.`, kind: 'ok' });
    for (const r of state.returns.filter((x) => !before.returns.some((y) => y.id === x.id))) { const o = state.orders.find((x) => x.id === r.order); state.flash.push({ text: `${o.name} asks to return something from ${o.number}. Open Returns to answer.`, kind: 'ok' }); }
    for (const o of gone) state.flash.push({ text: `${o.name} cancelled order ${o.number}.`, kind: 'bad' });
    if (page() === 'product') nav.innerHTML = menu(state, page()); else show(null, news[0]?.number); // never wipes a form that is being filled in
  });
  show();
}
if (typeof document !== 'undefined' && document.querySelector('.demo-bar')) begin(); // the shop pages use this file too, without the admin screens
