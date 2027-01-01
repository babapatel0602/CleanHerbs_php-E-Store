// Makes the admin demo (docs/admin) and the test checkout. make-preview.mjs runs this at the end.
// It fills the database on your own computer with made-up orders, then compares every demo page and action
// with the real shop. Nothing is written if one differs.
process.env.TZ = 'Asia/Kolkata';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync, cpSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';

export const VERSION = 6; // a higher number gives every visitor fresh demo data
export const coupons = [{ code: 'HERBS10', kind: 'percent', amount: 10, min_total: 300, active: 1 }, { code: 'WASHDAY', kind: 'flat', amount: 50, min_total: 400, active: 1 }, { code: 'RAIN15', kind: 'percent', amount: 15, min_total: 600, active: 0 }];
const stock = { 1: [31, 12, 3], 2: [5, 18, 4], 3: [27, 16, 9], 4: [22, 11, 8], 5: [34, 14, 7], 6: [19, 2, 10], 7: [41, 20, 12], 8: [16, 9, 6], 9: [24, 13, 11], 10: [14, 1, 0], 11: [29, 15, 4], 12: [8, 6, 5] }; // packs of 100, 250 and 500 g
const OUT = 'docs/admin/';
let BASE, DATABASE;

const sqlText = (v) => v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replaceAll('\\', '\\\\').replaceAll("'", "''")}'`;
function runSql(lines) {
  const input = ["SET NAMES utf8mb4; USE cleanherbs_db; SET time_zone = '+05:30';", ...lines].join('\n'), done = spawnSync(`${DATABASE} --default-character-set=utf8mb4`, { input, shell: true, encoding: 'utf8' });
  if (done.status !== 0) throw new Error('The database did not take the made-up data: ' + done.stderr);
}

/** Gives the shop the stock and discount codes of the demo, before its pages are copied. */
export function prepare(base, database) {
  if (!database || !/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(base)) throw new Error('Give the address of the shop on your own computer, then the command that opens its database.');
  [BASE, DATABASE] = [base, database];
  runSql([...Object.entries(stock).flatMap(([id, packs]) => packs.map((left, i) => `UPDATE product_sizes SET stock = ${left} WHERE product_id = ${id} AND grams = ${[100, 250, 500][i]};`)),
    'DELETE FROM coupons;', ...coupons.map((c) => `INSERT INTO coupons VALUES (${[c.code, c.kind, c.amount, c.min_total, c.active].map(sqlText)});`)]);
}

/** Somebody who visits the real shop. */
function visitor() {
  const jar = {}; let token;
  return async function open(path, fields, extra = {}) {
    const body = fields && new FormData(); if (fields) for (const [key, value] of Object.entries({ csrf: token, ...fields })) body.append(key, value);
    const reply = await fetch(new URL(path, BASE), { method: fields ? 'POST' : 'GET', body, redirect: 'manual', headers: { cookie: Object.entries(jar).map(([key, value]) => `${key}=${value}`).join('; '), ...extra } });
    for (const line of reply.headers.getSetCookie()) { const [, key, value] = line.match(/^([^=]+)=([^;]*)/); jar[key] = value; }
    const to = reply.headers.get('location'), html = await reply.text(); token = html.match(/name="csrf" (?:content|value)="(\w+)"/)?.[1] ?? token; open.at = new URL(path, BASE);
    return to ? open(new URL(to, new URL(path, BASE)).href) : html;
  };
}

export async function makeDemo(shop) {
// The browser files, in a folder of their own, so they can be tried here before anything is written
const trial = mkdtempSync(join(tmpdir(), 'cleanherbs-')); mkdirSync(join(trial, 'admin'));
writeFileSync(join(trial, 'package.json'), '{ "type": "module" }'); cpSync('tools/admin-demo.js', join(trial, 'admin/demo.js')); cpSync('tools/demo-shop.js', join(trial, 'demo-shop.js'));
const { act, deliveryTo, deliveryWords, fresh, makeOrder, render } = await import(pathToFileURL(join(trial, 'admin/demo.js'))), test = await import(pathToFileURL(join(trial, 'demo-shop.js')));
const open = visitor();
const plain = (text) => text.replaceAll('&quot;', '"').replaceAll('&#039;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
await open('about.php');
await open('register.php', { name: 'Shop Owner', email: 'owner@example.com', password: randomUUID() });
const list = await open('admin/products.php'); if (!list.includes('Clean Herbs admin')) throw new Error('This needs a fresh database, where nobody is the admin yet.');

/* ---------- The products, read from the real edit pages ---------- */
const products = [];
for (const id of [...list.matchAll(/product\.php\?id=(\d+)/g)].map((m) => Number(m[1])).sort((a, b) => a - b)) {
  const html = await open('admin/product.php?id=' + id), p = { id, sizes: {} };
  for (const [, name, value] of html.matchAll(/<input (?:type="color" )?name="(\w+)" value="([^"]*)"/g)) p[name] = plain(value);
  for (const [, name, value] of html.matchAll(/<textarea name="(\w+)"[^>]*>([^<]*)</g)) p[name] = plain(value);
  delete p.csrf; p.need = html.match(/<option value="(\w+)" selected>/)[1]; p.image = html.match(/products\/([\w.-]+)" alt="Current/)?.[1] ?? ''; p.slug = p.image.replace('.webp', ''); if (!shop.herbs[p.slug]) throw new Error('No page for ' + p.name);
  p.active = Number(/name="active" checked/.test(html)); p.featured = Number(/name="featured" checked/.test(html));
  for (const [, grams, price, stock] of html.matchAll(/name="price\[(\d+)\]"[^>]*value="([\d.]+)"[\s\S]*?name="stock\[\1\]"[^>]*value="(\d+)"/g)) p.sizes[grams] = { price: Number(price), stock: Number(stock) };
  products.push(p);
}

/* ---------- Made-up people, orders, reviews and messages ---------- */
let seed = 20270101; const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const people = `Asha Rao,Pune,Maharashtra,411001|Dev Malik,Delhi,Delhi,110001|Nina Joseph,Kochi,Kerala,682001|Kabir Sethi,Jaipur,Rajasthan,302001|Meera Iyer,Chennai,Tamil Nadu,600001|Ravi Das,Kolkata,West Bengal,700001|Pooja Shetty,Mangaluru,Karnataka,575001|Imran Shaikh,Nashik,Maharashtra,422001|Divya Reddy,Hyderabad,Telangana,500001|Gaurav Mishra,Lucknow,Uttar Pradesh,226001|Kavya Hegde,Bengaluru,Karnataka,560001|Neel Banerjee,Howrah,West Bengal,711101|Ritu Chawla,Chandigarh,Punjab,160017|Sameer Joshi,Indore,Madhya Pradesh,452001|Lakshmi Krishnan,Madurai,Tamil Nadu,625001|Tanvi Gokhale,Mumbai,Maharashtra,400001|Aditya Saxena,Bhopal,Madhya Pradesh,462001|Mary Fernandes,Panaji,Goa,403001|Zoya Ansari,Surat,Gujarat,395001|Bhavna Trivedi,Ahmedabad,Gujarat,380001|Nikhil Chandra,Patna,Bihar,800001|Sunita Borah,Guwahati,Assam,781001|Rohan Kulkarni,Nagpur,Maharashtra,440001|Leela Menon,Kozhikode,Kerala,673001|Arjun Bhatt,Dehradun,Uttarakhand,248001|Farida Mirza,Mysuru,Karnataka,570001`
  .split('|').map((line) => { const [name, city, state, pincode] = line.split(','); return { name, email: name.toLowerCase().replace(' ', '.') + '@example.com', phone: `9${Math.floor(random() * 10)}xxxxxx${10 + Math.floor(random() * 90)}`, address: `${1 + Math.floor(random() * 80)} Sample Street`, city, state, pincode }; }); // the middle of each phone number is hidden
const maker = { orders: [], products, coupons: structuredClone(coupons) }, COUNT = 94, notes = ['Please call before you come.', 'Leave it with the guard at the gate.', 'This is a gift, please do not put the bill in the box.', 'I am home after 6 pm.'];
for (let i = 0; i < COUNT; i++) {
  const ago = Math.round(44 * 1440 * (1 - (i + random() * .8) / COUNT) ** 1.18 + 14), hours = ago / 60, luck = random();
  const status = hours > 20 && luck < .07 ? 'Cancelled' : hours < 14 ? 'Placed' : hours < 52 ? 'Packed' : hours < 110 ? 'Shipped' : 'Delivered';
  const order = makeOrder(maker, people[Math.floor(random() ** 1.25 * people.length)], random, 0, { order: { status, note: random() < .14 ? notes[Math.floor(random() * notes.length)] : '' } });
  order.ago = ago; delete order.at;
}
maker.orders.sort((a, b) => b.ago - a.ago).forEach((order, i) => { order.id = i + 1; });
const words = [[2, 5, 'The colour is lovely. I made the iced tea and my whole family asked what it was.', 'shown', 30], [1, 4, 'Fresh green and very fine. Mixes into roti dough without lumps.', 'shown', 27], [7, 5, 'Strong smell and a deep yellow. I use much less than my old brand.', 'shown', 22], [6, 3, 'Works well but takes time to rinse out. Sieve it first.', 'shown', 18], [10, 4, 'Smells like real petals. I wish the small pack was cheaper.', 'shown', 14], [3, 1, 'Call me for cheap bulk powder, best rate in town!!', 'hidden', 11], [9, 5, 'Soaked it overnight with reetha, exactly as the page says. Very happy.', 'waiting', 3], [11, 4, 'Good in tea.\nThe zip on my pouch was a bit stiff.', 'waiting', 1.4], [1, 5, 'Ordered twice now. Delivery to Kochi took four days.', 'waiting', .3]];
const buyers = [0, 8, 4, 15, 10, 20, 17, 6, 2];
const reviews = words.map(([product, rating, body, status, days], i) => ({ id: i + 1, product, rating, body, status, who: people[buyers[i]].name, ago: Math.round(days * 1440) }));
const messages = [['Do you sell 1 kg packs for a salon? We need reetha and shikakai every month.', 1, 19], ['My order came with one pouch missing. Can you send it again?', 1, 12], ['Is the neem powder safe to use on the face, or only on the scalp?', 1, 8], ['Can I change the address on my order? I placed it this morning.', 0, 1.1], ['Will the 500 g rose pack be back in stock soon?\nI need two.', 0, .6], ['Thank you for the quick delivery. The recipe cards are a nice idea.', 0, .1]]
  .map(([body, done, days], i) => { const who = people[[3, 11, 12, 18, 22, 7][i]]; return { id: i + 1, name: who.name, email: who.email, body, done, ago: Math.round(days * 1440) }; });
const taken = new Set(), delivered = (days) => { const found = maker.orders.filter((o) => o.status === 'Delivered' && !taken.has(o.id)).sort((a, b) => Math.abs(a.ago - days * 1440) - Math.abs(b.ago - days * 1440))[0]; taken.add(found.id); return found; };
const returns = [
  [27, 'torn', 'I do not like the smell.', 'Refused', 'We can only take back pouches that arrived torn. An opened pouch cannot be sold again.', 21, 20.4],
  [19, 'missing', 'Only one pouch was in the box.', 'Refunded', 'You are right, we forgot to pack it. Sorry!', 13, 12.6, 11],
  [9.4, 'torn', 'The seal was open and there was powder in the box.', 'Approved', 'Sorry about that. The courier will call you before coming.', 4.1, 3.5],
  [7.2, 'wrong', 'The powder inside has a different colour from the picture.', 'Asked', '', .35],
].map(([days, reason, note, status, answer, asked, answered, refunded], i) => {
  const order = delivered(days), picked = order.items.map((_, n) => n === 0 ? 1 : 0), amount = test.refundFor({ products }, order, picked); if (status === 'Refunded') order.refunded = amount;
  return { id: i + 1, order: order.id, reason, note, amount, status, answer, packs: [{ item: 0, quantity: 1 }], ago: Math.round(asked * 1440), ...(answered && { answeredAgo: Math.round(answered * 1440) }), ...(refunded && { refundedAgo: refunded * 1440 }) };
});
const data = { version: VERSION, products, orders: maker.orders, returns, reviews, messages, coupons, people };

/* ---------- The same data in the real database ---------- */
const now = Math.floor(Date.now() / 1000) * 1000, state = fresh(data, now), q = sqlText;
const time = (at) => new Date(at + 198e5).toISOString().slice(0, 19).replace('T', ' ');
runSql([
  ...state.orders.flatMap((o) => [`INSERT INTO orders (id, number, name, email, phone, address, city, state, pincode, note, payment, subtotal, discount, delivery, total, coupon, status, expected_by, bill, billed_at, delivered_at, refunded, created_at) VALUES (${[o.id, o.number, o.name, o.email, o.phone, o.address, o.city, o.state, o.pincode, o.note, o.payment, o.subtotal, o.discount, o.delivery, o.total, o.coupon, o.status, time(o.expected).slice(0, 10), o.bill ?? null, o.bill ? time(o.billedAt) : null, o.deliveredAt ? time(o.deliveredAt) : null, o.refunded ?? 0, time(o.at)].map(q)});`,
    ...o.items.map((i) => `INSERT INTO order_items (order_id, product_id, size_id, name, grams, price, quantity) SELECT ${o.id}, product_id, id, ${q(i.name)}, grams, ${i.price}, ${i.quantity} FROM product_sizes WHERE product_id = ${i.product} AND grams = ${i.grams};`)]),
  ...state.returns.flatMap((r) => [`INSERT INTO order_returns (id, order_id, reason, note, amount, status, answer, created_at, answered_at, refunded_at) VALUES (${[r.id, r.order, r.reason, r.note, r.amount, r.status, r.answer, time(r.at), r.answeredAt ? time(r.answeredAt) : null, r.refundedAt ? time(r.refundedAt) : null].map(q)});`,
    ...r.packs.map((p) => `INSERT INTO return_items (return_id, item_id, quantity) SELECT ${r.id}, id, ${p.quantity} FROM order_items WHERE order_id = ${r.order} ORDER BY id LIMIT 1 OFFSET ${p.item};`)]),
  ...state.reviews.flatMap((r) => [`INSERT INTO users (name, email, password) VALUES (${q(r.who)}, ${q('review' + r.id + '@example.com')}, 'x');`, `INSERT INTO reviews (id, product_id, user_id, rating, body, status, created_at) VALUES (${[r.id, r.product].map(q)}, LAST_INSERT_ID(), ${[r.rating, r.body, r.status, time(r.at)].map(q)});`]),
  ...state.messages.map((m) => `INSERT INTO messages (id, name, email, body, done, created_at) VALUES (${[m.id, m.name, m.email, m.body, m.done, time(m.at)].map(q)});`)]);

/* ---------- Is every demo page the same as the real one? ---------- */
const even = (html) => html.replace(/<input type="hidden" name="csrf"[^>]*>/g, '').replace(/((?:href|action)="(?:\.\.\/)?[\w-]+)\.php/g, '$1.html').replace(/\s+/g, ' ').replace(/ ?(<\/?[a-z][^>]*?) ?(\/?>) ?/g, '$1$2').trim();
let compared = 0;
async function same(page, search = '', real, draft) {
  real ??= await open(`admin/${page}.php${search}`); compared++;
  const a = even(real.match(/<main>([\s\S]*)<\/main>/)[1]), b = even(render(page, new URLSearchParams(search), state, now, draft)[1]);
  if (a === b) return;
  let i = 0; while (a[i] === b[i]) i++;
  throw new Error(`The demo differs from admin/${page}.php${search}\n  real: …${a.slice(Math.max(0, i - 60), i + 120)}\n  demo: …${b.slice(Math.max(0, i - 60), i + 120)}`);
}
/** Does one thing in the real admin area and in the demo, then compares what the owner sees. */
async function both(page, search, fields) {
  const form = new FormData(); for (const [key, value] of Object.entries(fields)) form.append(key, value);
  const real = await open(`admin/${page}.php${search}`, fields), { to, draft } = act(page, new URLSearchParams(search), form, state);
  if (draft) return same(page, search, real, draft);
  const [next, rest = ''] = to.split('.html'); await same(next, rest, real);
}
const everything = async () => {
  for (const page of ['index', 'orders', 'returns', 'products', 'coupons', 'reviews', 'messages', 'product']) await same(page);
  for (const search of ['?status=Placed', '?status=Cancelled', '?status=&page=2', '?status=Delivered&q=rao', '?q=example.com&page=3', '?q=zzz', '?q=9']) await same('orders', search);
};
await everything();
for (const order of state.orders) await same('order', '?id=' + order.id);
for (const p of state.products) await same('product', '?id=' + p.id);

const waiting = state.orders.filter((o) => o.status === 'Placed'), form = (p, more) => ({ ...Object.fromEntries(Object.entries(p).filter(([key]) => !['id', 'sizes', 'image', 'picture', 'active', 'featured'].includes(key))), ...Object.fromEntries(Object.entries(p.sizes).flatMap(([g, s]) => [[`price[${g}]`, s.price], [`stock[${g}]`, s.stock]])), ...(p.active && { active: 'on' }), ...(p.featured && { featured: 'on' }), ...more });
await both('order', '?id=' + waiting[0].id, { status: 'Packed' });
await both('order', '?id=' + waiting[0].id, { status: 'Packed' });
await both('order', '?id=' + waiting[1].id, { status: 'Cancelled' });
await both('order', '?id=' + waiting[1].id, { status: 'Shipped' });
await both('reviews', '', { id: 9, status: 'shown' }); await both('reviews', '', { id: 8, status: 'hidden' });
await both('messages', '', { id: 4 }); await both('messages', '', { id: 1 });
await both('coupons', '', { do: 'switch', code: 'RAIN15' });
for (const code of [{ code: 'new20', kind: 'percent', amount: 20, min_total: 250 }, { code: 'NEW20', kind: 'flat', amount: 5, min_total: 0 }, { code: 'a!', kind: 'flat', amount: 5, min_total: 0 }, { code: 'HUGE', kind: 'percent', amount: 95, min_total: 0 }, { code: 'FLAT75', kind: 'flat', amount: 75.5, min_total: 1200 }]) await both('coupons', '', code);
await both('product', '?id=2', form(state.products[1], { 'price[100]': '195.5', 'stock[500]': '60', short_text: 'Pink & "bright" <b>petals</b>' }));
await both('product', '?id=10', form(state.products[9], { 'price[250]': '', 'price[500]': 'abc', name: '' }));
await both('product', '?id=12', (() => { const f = form(state.products[11]); delete f.active; return f; })());
await both('product', '', { name: 'Brahmi', need: 'hair', short_text: 'A new herb', description: 'Words', how_to_use: 'More words', care: '', story: '', uses: '', faq: '', seo_title: '', seo_text: '', hindi: 'ब्राह्मी', latin: '', part: '', taste: '', looks: '', color_field: '#DDEEDD', color_pigment: '#447744', color_ink: '#112211', 'price[100]': '99', 'stock[100]': '7', active: 'on' });
await everything();

/* ---------- Is the test checkout the same as the real one? ---------- */
const memory = {}, box = { localStorage: { getItem: (key) => memory[key] ?? null, setItem: (key, value) => { memory[key] = String(value); } }, document: { getElementById: () => ({ textContent: JSON.stringify(shop) }) }, location: new URL('http://x/index.html'), history: { pushState() {} }, addEventListener() {}, dispatchEvent() {}, setTimeout() {}, Event, URL, URLSearchParams, Response, console };
box.window = box; const shopSame = async () => { memory['cleanherbs-admin'] = JSON.stringify(state); runInNewContext(readFileSync('tools/preview.js', 'utf8'), box); }; // the cart of the preview, with the owner's changes from above
const guest = visitor(); await guest('about.php'); await shopSame();
const section = (html) => even(html.replace(/<a href="cart\.php">/g, '<a href="full-version.html" data-open="cart">').replace(/product\.php\?herb=([\w-]+)/g, 'herb-$1.html').replace(/code-\w+/g, 'code-x').match(/<section class="plain[^"]*">[\s\S]*<\/section>/)[0]).replaceAll('action="api/cart.html"', 'action="api/cart.php"');
const check = (what, real, demo) => { compared++; const a = section(real), b = section(demo); if (a === b) return; let i = 0; while (a[i] === b[i]) i++; throw new Error(`The test checkout differs: ${what}\n  real: …${a.slice(Math.max(0, i - 60), i + 140)}\n  demo: …${b.slice(Math.max(0, i - 60), i + 140)}`); };
const sizeOf = (slug, grams) => Object.entries(shop.sizes).find(([, size]) => size.herb === slug && size.grams === grams + ' g')[0];
const put = async (fields) => { const form = new FormData(); for (const [key, value] of Object.entries(fields)) form.append(key, value); await guest('api/cart.php', fields); return (await box.fetch('http://x/api/cart.php', { body: form })).json(); };
const blank = { name: '', email: '', phone: '', address: '', city: '', state: '', pincode: '', note: '', payment: 'cod' }, asha = { ...people[0], phone: '+91 99999-99999', note: 'Ring <twice> & wait', payment: 'demo' };
const checkout = async (what, form = blank, errors) => check(what, await guest('checkout.php'), test.checkoutPage(state, box.previewCart(), form, errors));
const placed = async (number) => { const html = await open('admin/orders.php?q=' + number), id = Number(html.match(/order\.php\?id=(\d+)/)[1]); return { id, at: Date.parse((await open('admin/order.php?id=' + id)).match(/Placed (\d+ \w+ \d+, [\d:]+ [ap]m)/)[1].replace(',', '')) }; };
async function buy(what, details) {
  const values = new FormData(); for (const [key, value] of Object.entries(details)) values.append(key, value);
  const { form, errors } = test.readForm(values), real = await guest('checkout.php', details);
  if (Object.keys(errors).length) return check(what, real, test.checkoutPage(state, box.previewCart(), form, errors));
  const number = guest.at.searchParams.get('number'), { at } = await placed(number), order = test.placeOrder(state, box.previewCart(), form, at, number); box.emptyCart(); await shopSame();
  check(what, real, test.orderPage(state, order, true)); return order;
}
await put({ do: 'add', size: sizeOf('hibiscus', 100), quantity: 2 }); await checkout('a small cart, which pays for delivery');
const near = visitor(); await near('about.php'); // somebody who checks PIN codes first
for (let pin = 100001; pin < 1e6; pin += 7013) { // a PIN code from every corner of the country, and many that do not exist
  compared++; const real = await near('api/pincode.php', { pin }, { accept: 'application/json' }).then(JSON.parse), found = deliveryTo(String(pin), Date.now());
  if ((real.error ?? real.text) !== (typeof found === 'string' ? found : deliveryWords(found))) throw new Error(`PIN code ${pin}\n  real: ${real.error ?? real.text}\n  demo: ${typeof found === 'string' ? found : deliveryWords(found)}`);
}
await near('api/pincode.php', { pin: '682001' }); await near('api/cart.php', { do: 'add', size: sizeOf('hibiscus', 100), quantity: 2 }); check('a checkout that knows the PIN code', await near('checkout.php'), test.checkoutPage(state, box.previewCart(), { ...blank, pincode: '682001', state: 'Kerala' }));
await put({ do: 'coupon', code: 'herbs10' }); await checkout('10 percent off');
await put({ do: 'bundle', set: 'wash-day' }); await checkout('a set'); await put({ do: 'add', size: sizeOf('reetha', 250), quantity: 9 }); await checkout('more than there is in stock');
await put({ do: 'coupon', code: 'RAIN15' }); await checkout('a code that the owner has just turned on'); await put({ do: 'coupon', code: 'NEW20' }); await checkout('a code that the owner has just made');
await buy('an empty form', blank); await buy('mistakes in the form', { ...asha, email: 'asha@', phone: '12345', pincode: '01234', address: 'Home', state: 'Atlantis' });
const order = await buy('a good order', asha), { id } = await placed(order.number);
for (const status of ['Packed', 'Shipped', 'Delivered']) { await both('order', '?id=' + id, { status }); check(status, await guest('order.php?number=' + order.number), test.orderPage(state, order)); }
check('the bill, inside the state, with a discount', await guest('bill.php?number=' + order.number), test.billPage(state, order));
const far = { ...asha, name: 'Nina Joseph', city: 'Kochi', state: 'Kerala', pincode: '682001', payment: 'cod' };
for (const o of state.orders) check('the customer page of order ' + o.id, await open('order.php?number=' + o.number), test.orderPage(state, o)); // also shows who can still return something
const givenBack = async (what, order, fields, real) => { const form = new FormData(); for (const [key, value] of Object.entries(fields)) form.append(key, value); real = await guest('return.php?number=' + order.number, fields); const { form: typed, errors } = test.askReturn(state, order, form, Date.now()); check(what, real, Object.keys(errors).length ? test.returnPage(state, order, typed, errors) : test.orderPage(state, order)); };
check('the return form', await guest('return.php?number=' + order.number), test.returnPage(state, order)); await givenBack('an empty return', order, { note: 'Hm "what" <b>now</b>' }); await givenBack('a return without a reason', order, { 'packs[1]': 1, reason: 'bored' });
await givenBack('a good return', order, { 'packs[0]': 1, 'packs[2]': 99, reason: 'wrong', note: 'Two lines\nof <text>' });
const asked = state.returns.at(-1); await both('order', '?id=' + id, { status: 'Cancelled' }); await both('returns', '', { id: asked.id, status: 'Refused', answer: '' }); await both('returns', '', { id: asked.id, status: 'Refunded' });
await both('returns', '', { id: asked.id, status: 'Approved', answer: 'Sorry & <thanks>' }); check('an approved return', await guest('order.php?number=' + order.number), test.orderPage(state, order));
await both('returns', '', { id: asked.id, status: 'Refunded', restock: 'on' }); check('a refunded return', await guest('order.php?number=' + order.number), test.orderPage(state, order)); check('a bill with a refund', await guest('bill.php?number=' + order.number), test.billPage(state, order));
await put({ do: 'add', size: sizeOf('turmeric', 100), quantity: 1 }); await put({ do: 'add', size: sizeOf('neem', 100), quantity: 1 });
const small = await buy('a small order to another state', far); await both('order', '?id=' + (await placed(small.number)).id, { status: 'Packed' });
check('the bill, to another state, with delivery', await guest('bill.php?number=' + small.number), test.billPage(state, small)); await both('order', '?id=' + small.id, { status: 'Delivered' });
await givenBack('the whole order, with the delivery charge', small, { 'packs[0]': 1, 'packs[1]': 1, reason: 'missing' }); await both('returns', '', { id: state.returns.at(-1).id, status: 'Refused', answer: 'The courier has a photo.' }); check('a refused return', await guest('order.php?number=' + small.number), test.orderPage(state, small)); await everything();
const repeat = await put({ do: 'again', number: order.number }); await checkout('ordering everything again'); if (!repeat.added.length) throw new Error('Order again added nothing.');
box.emptyCart(); for (const { id } of box.previewCart().items) throw new Error('The cart is not empty: ' + id); while ((await guest('checkout.php')).includes('<h1>Checkout</h1>')) for (const [, id] of (await guest('cart.php')).matchAll(/name="size" value="(\d+)"/g)) await guest('api/cart.php', { do: 'set', size: id, quantity: 0 });
await put({ do: 'add', size: sizeOf('turmeric', 500), quantity: 1 }); await put({ do: 'add', size: sizeOf('rose', 100), quantity: 3 });
const second = await buy('a second order', { ...asha, payment: 'cod', note: '' }); test.cancelOrder(state, second);
check('the customer cancels', await guest('order.php?number=' + second.number, { do: 'cancel' }), test.orderPage(state, second));
check('tracking', await guest('track.php'), test.trackPage()); check('tracking with a wrong email', await guest('track.php', { number: order.number.toLowerCase(), email: 'x@example.com' }), test.trackPage({ number: order.number.toLowerCase(), email: 'x@example.com' }, 'We could not find an order with that number and email.'));
await everything(); // the owner sees both orders, and the stock is right

/* ---------- Write the demo ---------- */
const shell = (await open('admin/index.php')), SAFE = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'";
const page = shell.replace(/<title>[^<]*/, '<title>Clean Herbs admin').replace('<meta name="robots"', `<meta http-equiv="Content-Security-Policy" content="${SAFE}">\n<meta name="robots"`).replace('</head>', '<link rel="modulepreload" href="demo.js"><link rel="modulepreload" href="data.js"><link rel="stylesheet" href="demo.css"></head>')
  .replace('<body>', `<body class="demo"><div class="demo-bar"><p><b>Admin demo.</b> Every name and order here is made up. What you change stays in your own browser.</p><div><button type="button" data-new>Send a test order</button><button type="button" data-reset>Start again</button></div></div>`)
  .replace(/(<nav aria-label="Admin">)[\s\S]*?<\/nav>/, '$1</nav>').replace(/<div class="aside-foot">[\s\S]*?<\/div>/, '<div class="aside-foot"><a href="../index.html">View shop</a><button type="button" data-leave>Log out</button></div>')
  .replace('href="index.php"', 'href="index.html"').replace(/<main>[\s\S]*<\/main>/, '<main tabindex="-1"><p class="slow">The demo is loading. If nothing happens in a few seconds, please refresh the page. It needs JavaScript.</p></main><script type="module" src="demo.js"></script>');
if (/\.php|csrf/.test(page)) throw new Error('The demo page still has a link to the server.');
mkdirSync(OUT, { recursive: true });
for (const name of ['index', 'orders', 'order', 'returns', 'products', 'product', 'coupons', 'reviews', 'messages']) writeFileSync(`${OUT}${name}.html`, page);
writeFileSync(OUT + 'data.js', '// Made-up data for the admin demo, written by tools/make-admin-demo.mjs\nexport default ' + JSON.stringify(data) + ';\n');
cpSync('tools/admin-demo.js', OUT + 'demo.js'); cpSync('tools/admin-demo.css', OUT + 'demo.css'); cpSync('assets/css/admin.css', 'docs/assets/css/admin.css');
cpSync('tools/demo-shop.js', 'docs/demo-shop.js'); cpSync('tools/demo-shop.css', 'docs/demo-shop.css');
console.log(`${compared} demo pages and actions match the real shop. docs/admin/ is ready, with ${data.orders.length} made-up orders.`);
}
