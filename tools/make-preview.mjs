// Copies the running shop into docs/ as plain pages, so GitHub can show it.
// It also makes the test checkout and the admin demo, see make-admin-demo.mjs. Run it with a fresh database:
//   node tools/make-preview.mjs http://localhost/cleanherbs/ "C:/xampp/mysql/bin/mysql.exe -uroot"
// Then import database/cleanherbs.sql again, because this fills it with made-up orders.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { VERSION, coupons, makeDemo, prepare } from './make-admin-demo.mjs';

const [BASE, DATABASE] = process.argv.slice(2);
prepare(BASE, DATABASE); // the shop and the admin demo start with the same stock
const OUT = 'docs/';
const page = async (path) => { const r = await fetch(new URL(path, BASE)); if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); };
const plain = (text) => text.replaceAll('&amp;', '&');

function nameOf(link) {
  const url = new URL(plain(link), 'http://x/'), q = url.searchParams, file = url.pathname.slice(1).replace('.php', '');
  if (file === 'shop') return ['shop', q.get('need'), q.get('sort') === 'popular' ? '' : q.get('sort')].filter(Boolean).join('-') + '.html' + url.hash;
  if (file === 'product') return `herb-${q.get('herb')}.html${url.hash}`;
  if (file === 'recipe') return `recipe-${q.get('make')}.html`;
  if (file === 'guide') return `guide-${q.get('read')}.html`;
  if (file === 'finder') return ['finder', q.get('for'), q.get('how'), q.get('time')].filter(Boolean).join('-') + '.html';
  return ['index', 'about', 'track', 'recipes', 'guides', 'questions', 'delivery', 'privacy', 'terms'].includes(file) ? file + '.html' : 'full-version.html';
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
const first = await page('shop.php');
const slugs = [...first.matchAll(/data-slug="([\w-]+)"/g)].map((m) => m[1]);
const shop = { version: VERSION, coupons, herbs: {}, sizes: {}, sets: {} };
for (const slug of slugs) {
  const html = await page('product.php?herb=' + slug);
  const sizes = [...html.matchAll(/name="size" value="(\d+)" data-price="₹([\d,.]+)" data-stock="(\d+)"[\s\S]*?<b>([^<]+)<\/b>/g)];
  for (const [, id, price, stock, grams] of sizes) shop.sizes[id] = { herb: slug, price: Number(price.replaceAll(',', '')), stock: Number(stock), grams };
  shop.herbs[slug] = { name: html.match(/<h1>([^<]+)/)[1], hindi: html.match(/pd-hindi" lang="hi">([^<]+)/)[1], text: html.match(/pd-text">([^<]+)/)[1], short: plain(first.match(new RegExp(`data-slug="${slug}"[\\s\\S]*?chip-short">([^<]*)`))[1]).replaceAll('&#039;', "'"), price: '₹' + sizes[0][2], first: sizes[0][1],
    image: html.match(/pd-image"><img src="([^"]+)/)[1], colours: html.match(/<body class="product" style="([^"]+)/)[1] };
}
const home = await page('index.php');
for (const [set] of home.matchAll(/<article class="set">[\s\S]*?<\/article>/g)) shop.sets[set.match(/name="set" value="([\w-]+)/)[1]] = [...set.matchAll(/herb=([\w-]+)/g)].map((m) => m[1]);

const recipes = [...new Set([...(await page('recipes.php')).matchAll(/recipe\.php\?make=([\w-]+)/g)].map((m) => m[1]))];
for (const recipe of recipes) shop.sets[recipe] = [...(await page('recipe.php?make=' + recipe)).match(/About the herbs?:([\s\S]*?)<\/p>/)[1].matchAll(/herb=([\w-]+)/g)].map((m) => m[1]);
const guides = [...new Set([...(await page('guides.php')).matchAll(/guide\.php\?read=([\w-]+)/g)].map((m) => m[1]))];
const pages = ['index.php', 'about.php', 'finder.php', 'recipes.php', 'guides.php', 'questions.php', 'delivery.php', 'privacy.php', 'terms.php', ...guides.map((g) => 'guide.php?read=' + g), ...recipes.map((r) => 'recipe.php?make=' + r), ...slugs.map((s) => 'product.php?herb=' + s)];
for (const need of ['', 'hair', 'skin', 'daily']) for (const sort of ['', 'low', 'high', 'name']) pages.push(`shop.php?need=${need}&sort=${sort}`);
const finder = await page('finder.php'), answers = (name) => [...finder.matchAll(new RegExp(`name="${name}" value="(\\w+)"`, 'g'))].map((m) => m[1]);
for (const a of answers('for')) for (const b of answers('how')) for (const c of answers('time')) pages.push(`finder.php?for=${a}&how=${b}&time=${c}`);

const data = `<script type="application/json" id="shop-data">${JSON.stringify(shop).replaceAll('<', '\\u003c')}</script><script src="preview.js?v=${Date.now()}"></script>`;
const SAFE = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'";
const PUBLIC = 'https://babapatel0602.github.io/CleanHerbs_php-E-Store/';
const convert = (html) => html
  .replace('<link rel="canonical"', `<meta name="robots" content="noindex">\n<meta http-equiv="Content-Security-Policy" content="${SAFE}">\n<link rel="canonical"`) // a demo shop should not turn up in Google
  .replace(/,"potentialAction":\{.*?"query-input":"[^"]*"\}/, '')
  .replace(/https?:\/\/[\w.:-]+\/(?:[\w-]+\/)*?([\w-]+\.php[^"<]*)/g, (all, link) => (all.startsWith(BASE) ? PUBLIC + nameOf(link) : all))
  .replaceAll(BASE, PUBLIC)
  .replace(/(<footer[\s\S]*?>Wishlist<\/a>)/, '$1<a href="admin/index.html">Admin demo</a>')
  .replace('<h2>When you browse</h2>', '<p>This preview has no server. Your cart stays in your own browser, and nothing you type is sent anywhere. The rest of this page is about the full version.</p><h2>When you browse</h2>')
  .replace(/<input type="hidden" name="csrf"[^>]*>/g, '').replace(/<meta name="csrf"[^>]*>\n?/, '')
  .replace(/(href|data-url|action(?=="shop))="([\w-]+\.php[^"]*)"/g, (_, attribute, link) => `${attribute}="${nameOf(link)}"`)
  .replace('<script src="assets/js/app.js', data + '\n<script src="assets/js/app.js');
for (const path of pages) {
  const html = convert(await page(path));
  if (!html.includes('src="preview.js') || /(href|src)="[^"]*\.php/.test(html)) throw new Error(path + ' would not work without a server');
  for (const [, facts] of html.matchAll(/ld\+json">(.*?)<\/script>/gs)) JSON.parse(facts); // stops here if the search data is broken
  writeFileSync(OUT + nameOf(path), html);
}

const shots = ['checkout', 'order', 'admin', 'admin-product'].filter((name) => existsSync(`tools/shots/${name}.webp`));
const captions = { checkout: 'Checkout, with cash on delivery', order: 'Order page with live status', admin: 'Admin overview with sales and low stock', 'admin-product': 'Editing a product in the admin area' };
const shell = convert(await page('about.php'));
writeFileSync(OUT + 'full-version.html', shell.replace(' aria-current="page"', '').replace(/<title>[^<]*/, '<title>The full version | Clean Herbs').replace(/<main id="main">[\s\S]*?<\/main>/, `<main id="main"><section class="plain"><h1>This part needs the full version</h1>
<p>You are looking at a preview on GitHub. It has no server, so it cannot take real orders or log you in. The full shop runs on PHP and MySQL.</p>
<p>You can still place a test order. Put a herb in your cart and press Checkout. Then open the admin demo and see the order arrive.</p>
<p style="margin:1.5rem 0 3rem;display:flex;flex-wrap:wrap;gap:.8rem"><a class="button" href="admin/index.html">Try the admin demo</a><a class="button outline" href="https://github.com/babapatel0602/CleanHerbs_php-E-Store">See the code</a></p>
${shots.map((name) => `<figure style="margin:0 0 3rem"><img src="shots/${name}.webp" alt="${captions[name]}" width="1440" height="900" loading="lazy" style="border:1px solid var(--line)"><figcaption style="margin-top:.6rem">${captions[name]}</figcaption></figure>`).join('\n')}</section></main>`));
cpSync('assets', OUT + 'assets', { recursive: true, filter: (path) => !/admin\.css|\.htaccess/.test(path) });
if (shots.length) cpSync('tools/shots', OUT + 'shots', { recursive: true });
writeFileSync(OUT + 'preview.js', readFileSync('tools/preview.js'));
writeFileSync(OUT + '.nojekyll', '');
for (const name of ['checkout', 'order', 'bill', 'return', 'track']) writeFileSync(`${OUT}${name}.html`, convert(await page('track.php')).replace(/<link rel="canonical"[^>]*>\n?/, '').replace(/<title>[^<]*/, `<title>${{ checkout: 'Checkout', order: 'Your order', bill: 'Your bill', return: 'Return something', track: 'Track an order' }[name]} | Clean Herbs`)
  .replace(/<main id="main">[\s\S]*?<\/main>/, '<main id="main"><section class="plain slow"><p>This page is loading. If nothing happens in a few seconds, please refresh it.</p></section></main>')
  .replace('</head>', '<link rel="modulepreload" href="demo-shop.js"><link rel="modulepreload" href="admin/demo.js"><link rel="modulepreload" href="admin/data.js"><link rel="stylesheet" href="demo-shop.css"><script type="module" src="demo-shop.js"></script>\n</head>'));
console.log(pages.length + 6, 'pages written to docs/');
await makeDemo(shop);
