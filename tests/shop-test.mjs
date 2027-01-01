// Tests the running shop from the outside, the way a browser uses it.
// Use a freshly imported database: node tests/shop-test.mjs http://localhost/cleanherbs/ [second address]
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const BASE = process.argv[2] ?? 'http://localhost/cleanherbs/';
const SECOND = process.argv[3] ?? BASE;
const secret = () => randomBytes(9).toString('hex');

class Visitor {
  constructor(base = BASE) { this.base = base; this.jar = {}; }
  async open(path, options = {}) {
    const response = await fetch(new URL(path, this.base), { redirect: 'manual', ...options, headers: { cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '), ...options.headers } });
    for (const line of response.headers.getSetCookie()) { const [, k, v] = line.match(/^([^=]+)=([^;]*)/); this.jar[k] = v; }
    const text = await response.text();
    assert.doesNotMatch(text, /<b>(Warning|Fatal error|Notice|Deprecated)<\/b>/, path + ' shows a PHP error');
    return { code: response.status, to: response.headers.get('location'), text, json: () => JSON.parse(text) };
  }
  async token() { return (await this.open('about.php')).text.match(/name="csrf" content="(\w+)"/)[1]; }
  async send(path, fields, headers = {}) {
    const body = new FormData();
    for (const [k, v] of Object.entries({ csrf: await this.token(), ...fields })) body.append(k, v);
    return this.open(path, { method: 'POST', body, headers });
  }
  cart(fields) { return this.send('api/cart.php', fields, { accept: 'application/json' }).then((r) => r.json()); }
  async sizes(herb) { return [...(await this.open('product.php?herb=' + herb)).text.matchAll(/name="size" value="(\d+)" data-price="([^"]+)" data-stock="(\d+)"/g)].map((m) => ({ id: m[1], price: m[2], stock: Number(m[3]) })); }
  order(more = {}) { return this.send('checkout.php', { name: 'Test Buyer', email: 'buyer@example.com', phone: '9999999999', address: '12 Test Street, Sample Nagar', city: 'Pune', state: 'Maharashtra', pincode: '411001', note: '', payment: 'cod', ...more }); }
}
const tests = [];
const test = (name, run) => tests.push([name, run]);
const admin = new Visitor(), buyer = new Visitor(), stranger = new Visitor();
const buyerPassword = secret();
let placed, buyerId = `buyer-${secret()}@example.com`;

test('a visitor from the internet cannot become the admin', async () => {
  const intruder = new Visitor();
  assert.equal((await intruder.send('register.php', { name: 'Intruder', email: 'intruder@example.com', password: secret() }, { 'x-forwarded-for': '203.0.113.9' })).to, 'account.php');
  assert.equal((await intruder.open('admin/index.php')).to, '../login.php');
});
test('the first account on this computer is the admin and later ones are not', async () => {
  assert.match((await admin.send('register.php', { name: 'Shop Owner', email: 'owner@example.com', password: secret() })).to, /admin/);
  assert.equal((await admin.open('admin/index.php')).code, 200);
  assert.equal((await buyer.send('register.php', { name: '<b>Buyer</b>', email: buyerId, password: buyerPassword })).to, 'account.php');
  for (const page of ['index', 'orders', 'order', 'returns', 'products', 'product', 'reviews', 'coupons', 'messages']) {
    for (const person of [buyer, stranger]) assert.equal((await person.open(`admin/${page}.php`)).to, '../login.php', page);
  }
});
test('names are shown as text, never as code', async () => {
  const { text } = await buyer.open('account.php');
  assert.ok(text.includes('&lt;b&gt;Buyer') && !text.includes('<b>Buyer'));
});
test('forms without the secret token are refused', async () => {
  const body = new FormData(); body.append('do', 'add'); body.append('size', '1');
  assert.equal((await stranger.open('api/cart.php', { method: 'POST', body, headers: { accept: 'application/json' } })).code, 419);
  assert.equal((await stranger.cart({ do: 'x' })).count, 0);
});
test('search works in English and Hindi, and ignores tricks', async () => {
  const find = async (q) => (await stranger.open('api/search.php?q=' + encodeURIComponent(q))).json().results.map((r) => r.name);
  assert.deepEqual(await find('mori'), ['Moringa']);
  assert.deepEqual(await find('हल्दी'), ['Turmeric']);
  assert.deepEqual(await find("' OR 1=1 --"), []);
  assert.deepEqual(await find('%%'), []);
});
test('filter and sort', async () => {
  const names = (await stranger.open('shop.php?need=hair&sort=low')).text.match(/chip-name">[^<]+/g).map((t) => t.slice(11));
  assert.deepEqual(names, ['Reetha', 'Henna', 'Shikakai', 'Bhringraj', 'Indigo', 'Hibiscus', 'Brahmi', 'Amla']);
});
test('strange addresses never show an error', async () => {
  for (const page of ['shop.php?need[]=1&sort[]=1&q[]=1', 'product.php?herb[]=1', 'order.php?number[]=1', 'finder.php?for[]=1', 'api/search.php?q[]=1']) assert.ok((await stranger.open(page)).code < 500, page);
  for (const page of ['orders.php?status[]=1&q[]=1&page[]=1', 'orders.php?page=999999', 'order.php?id[]=1', 'product.php?id=abc']) assert.ok((await admin.open('admin/' + page)).code < 500, page);
});
test('the cart adds up, and never goes past the stock', async () => {
  const [hibiscus] = await buyer.sizes('hibiscus');
  const big = (await buyer.sizes('hibiscus'))[2];
  let cart = await buyer.cart({ do: 'add', size: hibiscus.id, quantity: 2 });
  assert.equal(cart.total, '₹409'); // 2 x 180 + 49 delivery
  cart = await buyer.cart({ do: 'add', size: big.id, quantity: 50 });
  assert.equal(cart.count, 2 + big.stock);
  cart = await buyer.cart({ do: 'set', size: big.id, quantity: 0 });
  assert.equal(cart.count, 2);
  cart = await buyer.cart({ do: 'add', size: hibiscus.id, quantity: -5 });
  assert.equal(cart.count, 3);
  assert.ok((await buyer.cart({ do: 'add', size: '99999' })).error);
});
test('discount codes', async () => {
  assert.match((await buyer.cart({ do: 'coupon', code: 'nope' })).error, /does not work/);
  const cart = await buyer.cart({ do: 'coupon', code: 'herbs10' }); // 540 - 54 = 486, + 49
  assert.equal(cart.total, '₹535');
  await stranger.cart({ do: 'add', size: (await stranger.sizes('turmeric'))[0].id });
  assert.match((await stranger.cart({ do: 'coupon', code: 'HERBS10' })).error, /needs ₹300/);
});
test('ready-made sets add every herb', async () => {
  const visitor = new Visitor();
  assert.equal((await visitor.cart({ do: 'bundle', set: 'wash-day' })).count, 3);
  assert.ok((await visitor.cart({ do: 'bundle', set: 'zzz' })).error);
});
test('checkout explains what is missing and keeps what was typed', async () => {
  const { code, text } = await buyer.order({ phone: '123', pincode: '0', city: '' });
  assert.equal(code, 200);
  for (const words of ['10-digit mobile', '6-digit PIN', 'city or town', 'Test Buyer']) assert.ok(text.includes(words), words);
});
test('an order saves the address, lowers the stock and empties the cart', async () => {
  const before = (await buyer.sizes('hibiscus'))[0].stock;
  const { to } = await buyer.order();
  placed = to.match(/CH\d{7}/)[0];
  const { text } = await buyer.open(to);
  for (const words of ['12 Test Street', '411001', '₹535', 'Thank you']) assert.ok(text.includes(words), words);
  assert.equal((await buyer.sizes('hibiscus'))[0].stock, before - 3);
  assert.equal((await buyer.cart({ do: 'x' })).count, 0);
});
test('nobody else can open that order', async () => {
  assert.equal((await stranger.open('order.php?number=' + placed)).to, 'track.php');
  assert.equal((await stranger.send('track.php', { number: placed, email: 'wrong@example.com' })).code, 200);
  assert.match((await stranger.send('track.php', { number: placed, email: 'buyer@example.com' })).to, /order\.php/);
  assert.equal((await stranger.open('order.php?number=' + placed)).code, 200);
});
test('two people cannot both buy the last packs', async () => {
  const size = (await stranger.sizes('hibiscus'))[2];
  const two = [new Visitor(BASE), new Visitor(SECOND)];
  for (const person of two) { await person.cart({ do: 'add', size: size.id, quantity: size.stock }); await person.token(); }
  const where = (await Promise.all(two.map((person) => person.order()))).map((r) => r.to);
  assert.deepEqual(where.map((to) => to.startsWith('order.php')).sort(), [false, true], String(where));
  assert.equal((await stranger.sizes('hibiscus')).some((s) => s.id === size.id && s.stock > 0), false);
});
test('cancelling puts the stock back, once', async () => {
  const person = new Visitor();
  const size = (await person.sizes('neem'))[0];
  await person.cart({ do: 'add', size: size.id, quantity: 4 });
  const { to } = await person.order();
  assert.equal((await person.sizes('neem'))[0].stock, size.stock - 4);
  for (let i = 0; i < 2; i++) await person.send(to, { do: 'cancel' });
  assert.equal((await person.sizes('neem'))[0].stock, size.stock);
});
test('reviews need a delivered order and the admin’s approval', async () => {
  const say = { rating: 5, body: 'Lovely colour <script>alert(1)</script>' };
  await buyer.send('product.php?herb=hibiscus', say);
  assert.ok(!(await admin.open('admin/reviews.php')).text.includes('Lovely colour'));
  const id = (await admin.open('admin/orders.php?q=' + placed)).text.match(/order\.php\?id=(\d+)/)[1];
  const clock = (at) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }).format(at).replace(' at ', ', ');
  const shown = (await admin.open('admin/order.php?id=' + id)).text.match(/Placed (\d+ \w+ \d+, [\d:]+ [ap]m)/)[1];
  assert.ok([0, 1, 2].some((minutes) => clock(Date.now() - minutes * 6e4) === shown), 'the order time should be Indian time, but shows ' + shown);
  await admin.send('admin/order.php?id=' + id, { status: 'Delivered' });
  await buyer.send('product.php?herb=hibiscus', say);
  assert.ok(!(await stranger.open('product.php?herb=hibiscus')).text.includes('Lovely colour'));
  const review = (await admin.open('admin/reviews.php')).text.match(/name="id" value="(\d+)"/)[1];
  await admin.send('admin/reviews.php', { id: review, status: 'shown' });
  const { text } = await stranger.open('product.php?herb=hibiscus');
  assert.ok(text.includes('Lovely colour &lt;script&gt;'));
  await buyer.send('product.php?herb=hibiscus', say);
  assert.equal((await admin.open('admin/reviews.php')).text.match(/Lovely colour/g).length, 1);
});
const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const herb = { name: 'Test Brahmi', need: 'daily', short_text: 'A test herb.', description: 'Test.', how_to_use: 'Test.', color_field: '#ccddcc', color_pigment: '#336633', color_ink: '#112211', active: 'on', 'price[100]': '99.50', 'stock[100]': '5' };
test('the admin can add a product, and only real pictures are accepted', async () => {
  const fake = await admin.send('admin/product.php', { ...herb, picture: new File(['<?php echo 1;'], 'photo.jpg', { type: 'image/jpeg' }) });
  assert.match(fake.text, /choose a JPG, PNG or WebP/);
  assert.match((await admin.send('admin/product.php', { ...herb, color_field: 'red;}' })).text, /valid colours/);
  assert.equal((await admin.send('admin/product.php', { ...herb, picture: new File([pixel], 'x.php', { type: 'image/png' }) })).to, 'products.php');
  const { text } = await stranger.open('product.php?herb=test-brahmi');
  assert.match(text, /₹99\.50/);
  assert.match(text, /products\/test-brahmi-\w{8}\.webp/);
});
test('wishlist is kept after logging in', async () => {
  const guest = new Visitor();
  const id = (await guest.open('product.php?herb=rose')).text.match(/name="product" value="(\d+)"/)[1];
  await guest.send('api/wishlist.php', { product: id }, { accept: 'application/json' });
  assert.equal((await guest.send('login.php', { email: buyerId, password: buyerPassword })).to, 'account.php');
  assert.ok((await guest.open('wishlist.php')).text.includes('data-slug="rose"'));
});
test('contact messages reach the admin', async () => {
  await stranger.send('contact.php', { name: 'Asha', email: 'asha@example.com', body: 'Do you sell 1 kg packs?', website: '' });
  assert.ok((await admin.open('admin/messages.php')).text.includes('1 kg packs'));
});
test('guessing passwords is blocked after six tries', async () => {
  const thief = new Visitor();
  for (let i = 0; i < 6; i++) await thief.send('login.php', { email: buyerId, password: 'wrong-' + i });
  assert.match((await thief.send('login.php', { email: buyerId, password: buyerPassword })).text, /wait 15 minutes/);
});

test('Google gets the right facts, and private pages stay out of search', async () => {
  const { text } = await stranger.open('product.php?herb=amla');
  const [product, path] = JSON.parse(text.match(/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  assert.equal(product.name, 'Amla powder');
  assert.deepEqual(product.offers.map((o) => o.price), ['199.00', '439.00', '799.00']);
  assert.equal(path.itemListElement.length, 3);
  assert.ok(!('aggregateRating' in product), 'no reviews, so no stars');
  assert.ok(text.includes(`rel="canonical" href="${new URL('product.php?herb=amla', BASE)}"`));
  const map = (await stranger.open('sitemap.php')).text;
  assert.ok(map.match(/product\.php/g).length >= 24 && !map.includes('checkout'));
  for (const page of ['login.php', 'cart.php', 'product.php?herb=zzz']) assert.match((await stranger.open(page)).text, /content="noindex"/, page);
});

test('the fonts are stored here, and no page asks another company for anything', async () => {
  const css = (await stranger.open('assets/css/fonts.css')).text, files = [...css.matchAll(/url\('\.\.\/(fonts\/[\w-]+\.woff2)'\)/g)].map((m) => 'assets/' + m[1]);
  assert.equal(files.length, 8);
  for (const file of files) { const r = await fetch(BASE + file); assert.equal(r.status, 200, file); assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0, 4).toString(), 'wOF2', file); }
  for (const page of ['index.php', 'recipe.php?make=golden-milk', 'login.php']) {
    const html = (await stranger.open(page)).text;
    for (const [, file] of html.matchAll(/rel="preload" href="([^"]+)"/g)) assert.ok(files.includes(file), file);
    for (const [tag] of html.matchAll(/<(?:link rel="(?:stylesheet|preload|preconnect)"|script|img)[^>]*>/g)) assert.ok(!/(?:href|src)="https?:/.test(tag), tag);
  }
});

test('the home page opens with a powder burst that knows every pouch photo', async () => {
  const home = (await stranger.open('index.php')).text, file = home.match(/data-burst="([^"]+)"/)[1], code = (await stranger.open(file)).text;
  const shown = [...home.matchAll(/data-image="assets\/img\/products\/([\w-]+)\.webp"/g)].map((m) => m[1]);
  assert.equal(shown.length, 6);
  assert.equal(shown[0], 'hibiscus');
  assert.match(home, /<body class="home" style="--field:#[0-9A-F]{6};--pigment:#[0-9A-F]{6}/i); // the powder reads its colour from here
  for (const slug of shown) assert.ok(code.includes(`\n  ${slug}: { bag:`), slug + ' has no measurements');
  assert.ok(!/https?:\/\/|eval\(|new Function/.test(code));
});

test('every herb page shows how much powder each pack holds', async () => {
  const slugs = [...new Set([...(await stranger.open('shop.php')).text.matchAll(/data-slug="([\w-]+)"/g)].map((m) => m[1]))];
  const code = (await stranger.open('assets/js/heap.js')).text; assert.ok(slugs.length >= 12 && !/https?:\/\/|eval\(|new Function/.test(code));
  for (const slug of slugs) {
    const { text } = await stranger.open('product.php?herb=' + slug); if (!text.includes('id="buy"')) continue;
    for (const [, label, grams] of [...text.matchAll(/data-grams="(\d+)"[\s\S]*?<b>(\d+) g<\/b>/g)]) assert.equal(label, grams, slug);
    assert.match(text, /data-heap="assets\/js\/heap\.js\?v=\d+"><p data-heap-words>(100 g is about 35|250 g is about 85|500 g is about 170) teaspoons\./, slug);
  }
});

test('the 3D mixing scene has everything it needs, and the steps are still normal text', async () => {
  const read = (html) => { const at = html.match(/data-mix="([^"]+)" data-kind="(\w+)" data-scenes="([^"]+)"/); return { file: at[1], kind: at[2], scenes: JSON.parse(at[3].replaceAll('&quot;', '"')), steps: [...html.match(/class="mix-steps"[\s\S]*?<\/[ou]l>/)[0].matchAll(/<li>/g)].length }; };
  const code = (await stranger.open('assets/js/mix.js')).text;
  const all = async (page, what) => [...new Set([...(await stranger.open(page)).text.matchAll(what)].map((m) => m[0]))];
  const recipes = await all('recipes.php', /recipe\.php\?make=[\w-]+/g), herbs = (await all('shop.php', /product\.php\?herb=[\w-]+/g)).filter((herb) => !herb.includes('=test-')), pages = ['index.php', ...recipes, ...herbs];
  assert.equal(recipes.length, 14); assert.equal(herbs.length, 24);
  for (const page of pages) {
    const html = (await stranger.open(page)).text, mix = read(html);
    assert.equal((await stranger.open(mix.file)).code, 200);
    assert.ok(code.includes(`\n  ${mix.kind}: [`) && code.includes(` ${mix.kind}: '`), page + ' has no story');
    assert.equal(mix.steps, page === 'index.php' ? 4 : 5, page);
    for (const scene of mix.scenes) assert.ok(['she', 'he'].includes(scene.who), page + ' ends without a person');
    assert.equal((html.match(/data-steps="(short|full)"/g) ?? []).length, page === 'index.php' ? 0 : 2, page + ' buttons');
    assert.equal(mix.scenes.length, page === 'index.php' ? 4 : 1);
    if (mix.kind === 'make') assert.ok(code.includes(`'${mix.scenes[0].piece}'`) && ['glass', 'bowl'].includes(mix.scenes[0].use) && ['drink', 'hair', 'face'].includes(mix.scenes[0].act), page + ' does not know what to draw');
    for (const scene of mix.scenes) for (const key of ['base', 'done', 'deep', 'powder', 'ink', 'field', ...(mix.kind === 'make' ? ['fresh', 'dried'] : [])]) assert.match(scene[key], /^#[0-9a-f]{6}$/i, page + ' ' + key);
  }
  assert.ok(!(await stranger.open('product.php?herb=' + (await stranger.open('shop.php')).text.match(/data-slug="(test-[\w-]+)"/)[1])).text.includes('data-mix'), 'a herb added by the admin has no story, and its page still works');
  assert.ok(!/https?:\/\/|eval\(|new Function/.test(code), 'the scene must not load or run anything from outside');
});

test('the stories show how it feels, and never promise a cure', async () => {
  for (const page of ['shop.php', 'recipes.php']) for (const [link] of new Set([...(await stranger.open(page)).text.matchAll(/(?:product\.php\?herb|recipe\.php\?make)=[\w-]+/g)].map((m) => m[0])).entries()) {
    const steps = (await stranger.open(link)).text.match(/class="mix-steps">([\s\S]*?)<\/ol>/)?.[1] ?? '';
    assert.doesNotMatch(steps, /cure|heal|treat|disease|hair (fall|loss|growth)|grows? (your )?hair|fairer|whiten|lighten|immunity|detox|weight loss/i, link);
  }
});

test('a scene never plays faster than half a step a second, however hard you scroll', async () => {
  const code = (await stranger.open('assets/js/mix.js')).text, paces = [...code.match(/const PACE = \{([^}]+)\}, NORMAL = ([\d.]+)/).slice(1).join(' ').matchAll(/\.\d+/g)].map(Number);
  assert.ok(paces.length === 4 && paces.every((pace) => pace <= .5), paces.join(' '));
});

test('every herb has its pictures, a story, cautions and a place in the finder', async () => {
  const herbs = [...new Set([...(await stranger.open('shop.php')).text.matchAll(/data-slug="([\w-]+)"/g)].map((m) => m[1]))].filter((herb) => !herb.startsWith('test-')), finder = (await stranger.open('finder.php')).text;
  for (const herb of herbs) {
    const { text } = await stranger.open('product.php?herb=' + herb);
    for (const part of ['From plant to powder', 'At a glance', 'Ways to use it', 'Questions about', 'Good to know']) assert.ok(text.includes(part), herb + ' ' + part);
    for (const file of [`products/${herb}.webp`, `products/${herb}-512.webp`, `products/${herb}-768.webp`, `close/${herb}.webp`, `share/${herb}.jpg`]) assert.equal((await fetch(BASE + 'assets/img/' + file, { method: 'HEAD' })).status, 200, file);
  }
  assert.ok([...finder.matchAll(/data-fits="([^"]+)"/g)].filter((m) => m[1].includes(' ')).length === herbs.length, 'every herb needs more than one answer');
});

test('every recipe opens, uses real herbs and can fill the cart', async () => {
  const list = [...new Set([...(await stranger.open('recipes.php')).text.matchAll(/recipe\.php\?make=([\w-]+)/g)].map((m) => m[1]))];
  assert.equal(list.length, 14);
  for (const recipe of list) {
    const { code, text } = await stranger.open('recipe.php?make=' + recipe);
    assert.equal(code, 200);
    const herbs = text.match(/About the herbs?:([\s\S]*?)<\/p>/)[1].match(/product\.php/g).length;
    assert.equal((await new Visitor().cart({ do: 'bundle', set: recipe })).count, herbs, recipe);
    assert.equal((await stranger.open(`assets/img/recipes/${recipe}.webp`)).code, 200, recipe + ' picture');
  }
  assert.equal((await stranger.open('recipe.php?make=zzz')).code, 404);
  assert.ok((await stranger.open('recipe.php?make[]=1')).code === 404);
});

test('the browser is told to run only the shop’s own scripts', async () => {
  const response = await fetch(new URL('product.php?herb=rose', BASE)), rule = response.headers.get('content-security-policy');
  await response.text(); // Node stops with an error if a long page is never read
  assert.match(rule, /script-src 'self' 'nonce-\w{32}';/);
  assert.ok(!/script-src[^;]*unsafe/.test(rule) && !response.headers.get('x-powered-by'));
  const { text } = await admin.open('admin/index.php');
  assert.ok(!/<script(?![^>]*src)/.test(text) && !/ on(click|load|submit)=/.test(text));
});
test('changing the password logs out other devices', async () => {
  const phone = new Visitor(), laptop = new Visitor(), email = `two-${secret()}@example.com`, old = secret(), fresh = secret();
  await phone.send('register.php', { name: 'Two Devices', email, password: old });
  await laptop.send('login.php', { email, password: old });
  assert.equal((await phone.open('account.php')).code, 200);
  await laptop.send('account.php', { do: 'password', old, new: fresh });
  assert.equal((await laptop.open('account.php')).code, 200);
  assert.equal((await phone.open('account.php')).to, 'login.php');
});
test('every public page has its own title and description, one heading and enough to read', async () => {
  const links = [...(await stranger.open('sitemap.php')).text.matchAll(/<loc>([^<]+)/g)].map((m) => m[1].replaceAll('&amp;', '&'));
  const titles = new Set(), texts = new Set();
  await Promise.all(links.filter((link) => !link.includes('test-brahmi')).map(async (link) => {
    const { code, text } = await new Visitor().open(link);
    const title = text.match(/<title>([^<]+)/)[1], about = text.match(/name="description" content="([^"]+)/)[1];
    assert.equal(code, 200, link);
    assert.ok(title.length <= 68 && about.length >= 110 && about.length <= 165, `${link}: ${title.length}, ${about.length}`);
    assert.equal(text.match(/<h1/g).length, 1, link);
    for (const [, data] of text.matchAll(/ld\+json">(.*?)<\/script>/gs)) JSON.parse(data);
    const words = text.replace(/^[\s\S]*<main[^>]*>/, '').replace(/<\/main>[\s\S]*/, '').replace(/<[^>]+>/g, ' ').split(/\s+/).length;
    if (/herb=/.test(link)) assert.ok(words > 450, `${link} has ${words} words`);
    titles.add(title); texts.add(about);
  }));
  assert.ok(links.length > 35 && titles.size === links.length - 1 && texts.size === links.length - 1, `${links.length} pages, ${titles.size} titles, ${texts.size} descriptions`);
});
test('no link in the shop is broken', async () => {
  const visitor = new Visitor(), seen = new Set(['index.php']), list = ['index.php'];
  while (list.length) {
    await Promise.all(list.splice(0, 8).map(async (page) => {
      const { code, text } = await visitor.open(page);
      assert.ok(code < 400, page + ' gives ' + code);
      for (const [, link] of text.matchAll(/<a[^>]+href="([\w-]+\.php(?:\?[^"#]*)?)/g)) { const next = link.replaceAll('&amp;', '&'); if (!seen.has(next)) { seen.add(next); list.push(next); } }
    }));
  }
  assert.ok(seen.size > 40);
});
test('the GST bill adds up, is numbered in order and stays private', async () => {
  const rupees = (text) => Number(text.replace(/[₹,]/g, '')), bills = [];
  for (const [state, code] of [['Maharashtra', 'HERBS10'], ['Kerala', '']]) {
    const visitor = new Visitor();
    for (const [slug, quantity] of [['hibiscus', 1], ['turmeric', 2], ['neem', 1]]) await visitor.cart({ do: 'add', size: (await visitor.sizes(slug))[0].id, quantity });
    if (code) await visitor.cart({ do: 'coupon', code });
    const number = (await visitor.order({ state })).to.match(/CH\d{7}/)[0], page = 'bill.php?number=' + number;
    assert.match((await visitor.open(page)).to, /order\.php/); // not packed yet
    const id = (await admin.open('admin/orders.php?q=' + number)).text.match(/order\.php\?id=(\d+)/)[1];
    await admin.send('admin/order.php?id=' + id, { status: 'Packed' });
    await admin.send('admin/order.php?id=' + id, { status: 'Shipped' });
    const { code: answer, text } = await visitor.open(page), all = [...text.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map(([, name, value]) => [name, rupees(value)]), sum = Object.fromEntries(all);
    assert.equal(answer, 200); assert.match(text, /content="noindex"/);
    const rows = [...text.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, row]) => [...row.matchAll(/class="num">([^<]+)/g)].map((m) => rupees(m[1])).slice(-3));
    const add = (i) => Math.round(rows.reduce((total, row) => total + row[i] * 100, 0)) / 100, paid = rupees((await visitor.open('order.php?number=' + number)).text.match(/class="grand"><dt>Total<\/dt><dd>([^<]+)/)[1]);
    assert.deepEqual([add(0), add(2)], [sum['Before GST'], sum.Total]); assert.equal(sum.Total, paid);
    const tax = state === 'Kerala' ? [sum['IGST 5%']] : [sum['CGST 2.5%'], sum['SGST 2.5%']];
    assert.equal(tax.length === 2 ? tax[0] : 0, tax.length === 2 ? tax[1] : 0);
    assert.equal(Math.round(tax.reduce((a, b) => a + b) * 100), Math.round((sum.Total - sum['Before GST']) * 100)); assert.equal(add(1), Math.round(tax.reduce((a, b) => a + b) * 100) / 100);
    assert.ok(Math.abs(sum['Before GST'] * 1.05 - sum.Total) < .05);
    bills.push(text.match(/Bill <b>(CH\/\d\d-\d\d\/\d{5})<\/b>/)[1]);
    assert.equal((await new Visitor().open(page)).to, 'track.php');
    assert.ok((await admin.open('admin/order.php?id=' + id)).text.includes(bills.at(-1)));
  }
  assert.equal(Number(bills[1].slice(-5)), Number(bills[0].slice(-5)) + 1);
});

test('order again fills the cart, and says what is missing', async () => {
  const visitor = new Visitor(), [rose] = await visitor.sizes('rose'), [musli] = await visitor.sizes('safed-musli');
  await visitor.cart({ do: 'add', size: rose.id, quantity: 2 }); await visitor.cart({ do: 'add', size: musli.id, quantity: 1 });
  const number = (await visitor.order()).to.match(/CH\d{7}/)[0];
  const again = await visitor.cart({ do: 'again', number });
  assert.deepEqual([again.count, again.error, again.added.length], [3, null, 2]);
  assert.ok((await new Visitor().cart({ do: 'again', number })).error);
  const edit = (await admin.open('admin/products.php')).text.match(/Safed musli<\/td>[\s\S]*?product\.php\?id=(\d+)/)[1], html = (await admin.open('admin/product.php?id=' + edit)).text;
  const fields = Object.fromEntries([...html.matchAll(/<(?:input|textarea)[^>]* ?name="([\w[\]]+)"(?:[^>]*? value="([^"]*)"|[^>]*>([^<]*)<\/textarea>)/g)].filter(([, name]) => name !== 'csrf').map(([, name, value, text]) => [name, (value ?? text ?? '').replaceAll('&quot;', '"').replaceAll('&#039;', "'").replaceAll('&amp;', '&')]));
  await admin.send('admin/product.php?id=' + edit, { ...fields, need: 'daily', active: 'on', 'stock[100]': 0 });
  const other = new Visitor(); await other.send('track.php', { number, email: 'buyer@example.com' });
  const part = await other.cart({ do: 'again', number });
  assert.match(part.error, /Safed musli 100 g is sold out/); assert.deepEqual([part.count, part.added.length], [2, 1]);
  await admin.send('admin/product.php?id=' + edit, { ...fields, need: 'daily', active: 'on' });
});

test('a PIN code gives the right state and working days', async () => {
  const visitor = new Visitor(), ask = async (pin) => (await visitor.send('api/pincode.php', { pin, herb: 'hibiscus' }, { accept: 'application/json' })).json();
  const now = new Date(Date.now() + 198e5), iso = (day) => day.toISOString().slice(0, 10), off = (day) => day.getUTCDay() === 0 || ['01-26', '08-15', '10-02'].includes(iso(day).slice(5)); // Indian time
  const after = (count) => { const day = new Date(iso(now)); if (now.getUTCHours() >= 14 || off(day)) count++; while (count) { day.setUTCDate(day.getUTCDate() + 1); if (!off(day)) count--; } return iso(day); };
  for (const [pin, state, least, most] of [['411045', 'Maharashtra', 1, 2], ['400001', 'Maharashtra', 2, 3], ['403001', 'Goa', 3, 4], ['452001', 'Madhya Pradesh', 3, 4], ['682001', 'Kerala', 4, 6], ['682555', 'Lakshadweep', 6, 9], ['110001', 'Delhi', 4, 6], ['194101', 'Ladakh', 6, 9], ['737101', 'Sikkim', 6, 9], ['800001', 'Bihar', 4, 6], ['248001', '', 4, 6]]) {
    const answer = await ask(pin);
    assert.deepEqual([answer.state, answer.from, answer.to], [state, after(least), after(most)], pin);
  }
  assert.match((await ask('248001')).text, /Uttar Pradesh or Uttarakhand/);
  for (const [pin, words] of [['4110', '6-digit'], ['011001', '6-digit'], ['990001', 'army'], ['290001', 'do not know']]) assert.ok((await ask(pin)).error.includes(words), pin);
  await ask('682001');
  assert.ok((await visitor.open('product.php?herb=neem')).text.includes('Arrives in Kerala between')); // remembered
  const [size] = await visitor.sizes('neem'); await visitor.cart({ do: 'add', size: size.id });
  assert.match((await visitor.open('checkout.php')).text, /name="pincode" value="682001"[\s\S]*<option selected>Kerala/);
  assert.ok((await visitor.order({ pincode: '290001' })).text.includes('We do not know this PIN code.'));
  const { to } = await visitor.order({ pincode: '682001', state: 'Kerala', city: 'Kochi' }), number = to.match(/CH\d{7}/)[0], due = new Date(after(6)), day = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(due);
  assert.ok((await visitor.open(to)).text.includes(`Expected by <b>${day}</b>`), day);
  const id = (await admin.open('admin/orders.php?q=' + number)).text.match(/order\.php\?id=(\d+)/)[1], owner = (await admin.open('admin/order.php?id=' + id)).text;
  assert.ok(owner.includes(`Promised by ${day.split(' ').slice(1).join(' ')} ${due.getUTCFullYear()}`) && !owner.includes('>Late<'));
});

test('returns follow the rules, and the refund is what was really paid', async () => {
  const visitor = new Visitor(), [pink] = await visitor.sizes('hibiscus'), [tulsi] = await visitor.sizes('tulsi'), sales = async () => Number((await admin.open('admin/index.php')).text.match(/Sales, last 30 days<\/dt><dd>₹([\d,.]+)/)[1].replaceAll(',', ''));
  const buy = async (packs, code) => {
    for (const [size, quantity] of packs) await visitor.cart({ do: 'add', size, quantity });
    if (code) await visitor.cart({ do: 'coupon', code });
    const number = (await visitor.order()).to.match(/CH\d{7}/)[0], id = (await admin.open('admin/orders.php?q=' + number)).text.match(/order\.php\?id=(\d+)/)[1];
    return { number, page: 'return.php?number=' + number, order: 'order.php?number=' + number, mark: (status) => admin.send('admin/order.php?id=' + id, { status }), admin: 'admin/order.php?id=' + id };
  };
  const first = await buy([[pink.id, 2], [tulsi.id, 1]], 'HERBS10');
  assert.match((await visitor.open(first.page)).to, /order\.php/); // not delivered yet
  await first.mark('Delivered');
  assert.ok((await visitor.open(first.order)).text.includes('Return something'));
  assert.equal((await new Visitor().open(first.page)).to, 'track.php');
  const wrong = (await visitor.send(first.page, { 'packs[0]': 0, 'packs[1]': 0, note: 'x' })).text;
  assert.ok(wrong.includes('Choose at least one pack.') && wrong.includes('Choose what went wrong.'));
  assert.match((await visitor.send(first.page, { 'packs[0]': 1, 'packs[1]': -5, reason: 'torn', note: 'It was <b>open</b>' })).to, /order\.php/);
  const asked = (await visitor.open(first.order)).text;
  assert.ok(asked.includes('Hibiscus 100 g, 1 pack. Refund: ₹162.') && !asked.includes('Return something')); // 180 less 10 percent
  assert.match((await visitor.send(first.page, { 'packs[0]': 2, reason: 'torn' })).to, /order\.php/); // only once
  await first.mark('Cancelled'); assert.match((await admin.open(first.admin)).text, /cannot be cancelled/);
  const inbox = (await admin.open('admin/returns.php')).text, id = inbox.match(/name="id" value="(\d+)"/)[1];
  assert.ok(inbox.includes('It was &lt;b&gt;open&lt;/b&gt;') && inbox.match(/<article/g).length === 1);
  await admin.send('admin/returns.php', { id, status: 'Refunded' }); await admin.send('admin/returns.php', { id, status: 'Refused', answer: ' ' });
  assert.ok((await visitor.open(first.order)).text.includes('We are looking at it')); // it must be approved first, and a refusal needs a message
  await admin.send('admin/returns.php', { id, status: 'Approved', answer: 'Sorry about that.' });
  const before = await sales(), stock = (await visitor.sizes('hibiscus'))[0].stock;
  await admin.send('admin/returns.php', { id, status: 'Refunded', restock: 'on' }); await admin.send('admin/returns.php', { id, status: 'Refunded', restock: 'on' });
  assert.equal((await visitor.sizes('hibiscus'))[0].stock, stock + 1); assert.equal(Math.round((before - await sales()) * 100), 16200);
  const done = (await visitor.open(first.order)).text; assert.ok(done.includes('Sorry about that.') && done.includes('-₹162') && /Refunded on \d+ \w+ \d{4}/.test(done));
  assert.ok((await visitor.open('bill.php?number=' + first.number)).text.includes('₹162 of this bill was refunded.'));

  const small = await buy([[tulsi.id, 1]]); await small.mark('Delivered');
  await visitor.send(small.page, { 'packs[0]': 9, reason: 'missing' });
  assert.ok((await visitor.open(small.order)).text.includes('Refund: ₹214.')); // 165, and 49 for delivery because the whole order comes back
  const other = (await admin.open('admin/returns.php')).text.match(/name="id" value="(\d+)"/)[1];
  await admin.send('admin/returns.php', { id: other, status: 'Refused', answer: 'The courier has a photo of it.' });
  const no = (await visitor.open(small.order)).text; assert.ok(no.includes('We could not accept this return.') && no.includes('The courier has a photo of it.') && !no.includes('-₹214'));
  assert.equal((await visitor.open('admin/returns.php')).to, '../login.php');
});

test('one visitor cannot flood the shop with orders', async () => {
  const visitor = new Visitor(), [size] = await visitor.sizes('tulsi');
  let blocked = false;
  for (let i = 0; i < 11 && !blocked; i++) { await visitor.cart({ do: 'add', size: size.id }); blocked = /Too many orders/.test((await visitor.order()).text); }
  assert.ok(blocked);
});

let failed = 0;
for (const [name, run] of tests) {
  try { await run(); console.log('PASS ', name); } catch (error) { failed++; console.log('FAIL ', name, '\n     ', String(error.message).split('\n').slice(0, 6).join('\n      ')); }
}
console.log(`\n${tests.length - failed} of ${tests.length} tests passed`);
process.exit(failed ? 1 : 0);
