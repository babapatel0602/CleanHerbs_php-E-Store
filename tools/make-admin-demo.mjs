// Adds the clickable admin demo to docs/admin. Run it after make-preview.mjs, on your own computer, with a fresh database.
//   node tools/make-admin-demo.mjs http://localhost/cleanherbs/ "C:/xampp/mysql/bin/mysql.exe -uroot"
// It fills the database with made-up orders, then compares every demo page and action with the real admin area.
// Nothing is written if a page differs. Import database/cleanherbs.sql again afterwards.
process.env.TZ = 'Asia/Kolkata';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, cpSync, readFileSync, existsSync } from 'node:fs';
import { act, fresh, makeOrder, render } from './admin-demo.js';

const [BASE, DATABASE] = process.argv.slice(2), OUT = 'docs/admin/';
if (!DATABASE || !/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(BASE)) throw new Error('Give the address of the shop on your own computer, then the command that opens its database.');
if (!existsSync('docs/index.html')) throw new Error('Run tools/make-preview.mjs first.');

/* ---------- A visitor who becomes the admin of the fresh shop ---------- */
const jar = {};
async function open(path, fields) {
  const body = fields && new FormData(); if (fields) for (const [key, value] of Object.entries({ csrf: jar.token, ...fields })) body.append(key, value);
  const reply = await fetch(new URL(path, BASE), { method: fields ? 'POST' : 'GET', body, redirect: 'manual', headers: { cookie: Object.entries(jar).filter(([key]) => key !== 'token').map(([key, value]) => `${key}=${value}`).join('; ') } });
  for (const line of reply.headers.getSetCookie()) { const [, key, value] = line.match(/^([^=]+)=([^;]*)/); jar[key] = value; }
  const to = reply.headers.get('location'), html = await reply.text(); jar.token = html.match(/name="csrf" (?:content|value)="(\w+)"/)?.[1] ?? jar.token;
  return to ? open(new URL(to, new URL(path, BASE)).href) : html;
}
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
  delete p.csrf; p.need = html.match(/<option value="(\w+)" selected>/)[1]; p.image = html.match(/products\/([\w.-]+)" alt="Current/)?.[1] ?? '';
  p.active = Number(/name="active" checked/.test(html)); p.featured = Number(/name="featured" checked/.test(html));
  for (const [, grams, price, stock] of html.matchAll(/name="price\[(\d+)\]"[^>]*value="([\d.]+)"[\s\S]*?name="stock\[\1\]"[^>]*value="(\d+)"/g)) p.sizes[grams] = { price: Number(price), stock: Number(stock) };
  products.push(p);
}

/* ---------- Made-up people, orders, reviews and messages ---------- */
let seed = 20270101; const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const people = `Asha Rao,Pune,Maharashtra,411001|Dev Malik,Delhi,Delhi,110001|Nina Joseph,Kochi,Kerala,682001|Kabir Sethi,Jaipur,Rajasthan,302001|Meera Iyer,Chennai,Tamil Nadu,600001|Ravi Das,Kolkata,West Bengal,700001|Pooja Shetty,Mangaluru,Karnataka,575001|Imran Shaikh,Nashik,Maharashtra,422001|Divya Reddy,Hyderabad,Telangana,500001|Gaurav Mishra,Lucknow,Uttar Pradesh,226001|Kavya Hegde,Bengaluru,Karnataka,560001|Neel Banerjee,Howrah,West Bengal,711101|Ritu Chawla,Chandigarh,Punjab,160017|Sameer Joshi,Indore,Madhya Pradesh,452001|Lakshmi Krishnan,Madurai,Tamil Nadu,625001|Tanvi Gokhale,Mumbai,Maharashtra,400001|Aditya Saxena,Bhopal,Madhya Pradesh,462001|Mary Fernandes,Panaji,Goa,403001|Zoya Ansari,Surat,Gujarat,395001|Bhavna Trivedi,Ahmedabad,Gujarat,380001|Nikhil Chandra,Patna,Bihar,800001|Sunita Borah,Guwahati,Assam,781001|Rohan Kulkarni,Nagpur,Maharashtra,440001|Leela Menon,Kozhikode,Kerala,673001|Arjun Bhatt,Dehradun,Uttarakhand,248001|Farida Mirza,Mysuru,Karnataka,570001`
  .split('|').map((line) => { const [name, city, state, pincode] = line.split(','); return { name, email: name.toLowerCase().replace(' ', '.') + '@example.com', phone: `9${Math.floor(random() * 10)}xxxxxx${10 + Math.floor(random() * 90)}`, address: `${1 + Math.floor(random() * 80)} Sample Street`, city, state, pincode }; }); // the middle of each phone number is hidden
const stock = { 1: [31, 12, 3], 2: [5, 18, 4], 3: [27, 16, 9], 4: [22, 11, 8], 5: [34, 14, 7], 6: [19, 2, 10], 7: [41, 20, 12], 8: [16, 9, 6], 9: [24, 13, 11], 10: [14, 1, 0], 11: [29, 15, 4], 12: [8, 6, 5] };
for (const p of products) [100, 250, 500].forEach((grams, i) => { if (p.sizes[grams]) p.sizes[grams].stock = stock[p.id]?.[i] ?? 20; });
const coupons = [{ code: 'HERBS10', kind: 'percent', amount: 10, min_total: 300, active: 1 }, { code: 'WASHDAY', kind: 'flat', amount: 50, min_total: 400, active: 1 }, { code: 'RAIN15', kind: 'percent', amount: 15, min_total: 600, active: 0 }];

const maker = { orders: [], products, coupons }, COUNT = 94, notes = ['Please call before you come.', 'Leave it with the guard at the gate.', 'This is a gift, please do not put the bill in the box.', 'I am home after 6 pm.'];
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
const data = { version: 1, products, orders: maker.orders, reviews, messages, coupons, people };

/* ---------- The same data in the real database ---------- */
const now = Math.floor(Date.now() / 1000) * 1000, state = fresh(data, now), q = (v) => v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replaceAll('\\', '\\\\').replaceAll("'", "''")}'`;
const time = (at) => new Date(at + 198e5).toISOString().slice(0, 19).replace('T', ' ');
const sql = ['SET NAMES utf8mb4; USE cleanherbs_db; SET time_zone = \'+05:30\';', ...products.flatMap((p) => Object.entries(p.sizes).map(([grams, s]) => `UPDATE product_sizes SET stock = ${s.stock} WHERE product_id = ${p.id} AND grams = ${grams};`)), 'DELETE FROM coupons;',
  ...coupons.map((c) => `INSERT INTO coupons VALUES (${[c.code, c.kind, c.amount, c.min_total, c.active].map(q)});`),
  ...state.orders.flatMap((o) => [`INSERT INTO orders (id, number, name, email, phone, address, city, state, pincode, note, payment, subtotal, discount, delivery, total, coupon, status, created_at) VALUES (${[o.id, o.number, o.name, o.email, o.phone, o.address, o.city, o.state, o.pincode, o.note, o.payment, o.subtotal, o.discount, o.delivery, o.total, o.coupon, o.status, time(o.at)].map(q)});`,
    ...o.items.map((i) => `INSERT INTO order_items (order_id, product_id, size_id, name, grams, price, quantity) SELECT ${o.id}, product_id, id, ${q(i.name)}, grams, ${i.price}, ${i.quantity} FROM product_sizes WHERE product_id = ${i.product} AND grams = ${i.grams};`)]),
  ...state.reviews.flatMap((r) => [`INSERT INTO users (name, email, password) VALUES (${q(r.who)}, ${q('review' + r.id + '@example.com')}, 'x');`, `INSERT INTO reviews (id, product_id, user_id, rating, body, status, created_at) VALUES (${[r.id, r.product].map(q)}, LAST_INSERT_ID(), ${[r.rating, r.body, r.status, time(r.at)].map(q)});`]),
  ...state.messages.map((m) => `INSERT INTO messages (id, name, email, body, done, created_at) VALUES (${[m.id, m.name, m.email, m.body, m.done, time(m.at)].map(q)});`)].join('\n');
const filled = spawnSync(`${DATABASE} --default-character-set=utf8mb4`, { input: sql, shell: true, encoding: 'utf8' });
if (filled.status !== 0) throw new Error('The database did not take the made-up data: ' + filled.stderr);

/* ---------- Is every demo page the same as the real one? ---------- */
const even = (html) => html.replace(/<input type="hidden" name="csrf"[^>]*>/g, '').replace(/((?:href|action)="[\w-]+)\.php/g, '$1.html').replace(/\s+/g, ' ').replace(/ ?(<\/?[a-z][^>]*?) ?(\/?>) ?/g, '$1$2').trim();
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
  for (const page of ['index', 'orders', 'products', 'coupons', 'reviews', 'messages', 'product']) await same(page);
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

/* ---------- Write the demo ---------- */
const shell = (await open('admin/index.php')), SAFE = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'";
const page = shell.replace(/<title>[^<]*/, '<title>Clean Herbs admin').replace('<meta name="robots"', `<meta http-equiv="Content-Security-Policy" content="${SAFE}">\n<meta name="robots"`).replace('</head>', '<link rel="modulepreload" href="demo.js"><link rel="modulepreload" href="data.js"><link rel="stylesheet" href="demo.css"></head>')
  .replace('<body>', `<body class="demo"><div class="demo-bar"><p><b>Admin demo.</b> Every name and order here is made up. What you change stays in your own browser.</p><div><button type="button" data-new>Send a test order</button><button type="button" data-reset>Start again</button></div></div>`)
  .replace(/(<nav aria-label="Admin">)[\s\S]*?<\/nav>/, '$1</nav>').replace(/<div class="aside-foot">[\s\S]*?<\/div>/, '<div class="aside-foot"><a href="../index.html">View shop</a><button type="button" data-leave>Log out</button></div>')
  .replace('href="index.php"', 'href="index.html"').replace(/<main>[\s\S]*<\/main>/, '<main tabindex="-1"><p class="slow">The demo is loading. If nothing happens in a few seconds, please refresh the page. It needs JavaScript.</p></main><script type="module" src="demo.js"></script>');
if (/\.php|csrf/.test(page)) throw new Error('The demo page still has a link to the server.');
mkdirSync(OUT, { recursive: true });
for (const name of ['index', 'orders', 'order', 'products', 'product', 'coupons', 'reviews', 'messages']) writeFileSync(`${OUT}${name}.html`, page);
writeFileSync(OUT + 'data.js', '// Made-up data for the admin demo, written by tools/make-admin-demo.mjs\nexport default ' + JSON.stringify(data) + ';\n');
writeFileSync(OUT + 'demo.js', readFileSync('tools/admin-demo.js')); writeFileSync(OUT + 'demo.css', readFileSync('tools/admin-demo.css'));
cpSync('assets/css/admin.css', 'docs/assets/css/admin.css');
console.log(`${compared} demo pages match the real admin area. docs/admin/ is ready, with ${data.orders.length} made-up orders.`);
