# Clean Herbs

A full online shop for Ayurvedic powders, built with PHP and MySQL. Every page takes its colour from the herb it shows.

**[Open the live preview](https://babapatel0602.github.io/CleanHerbs_php-E-Store/)** to browse, search, use the herb finder and place a test order.

**[Try the admin demo](https://babapatel0602.github.io/CleanHerbs_php-E-Store/admin/)** to run the shop for five minutes. Pack an order, change a price, approve a review and make a discount code.

**Best with two tabs:** buy something in the shop, and watch the order arrive in the admin demo. Mark it as shipped there, and the customer's page changes by itself. Mark it as delivered, and the customer can ask for a return. Every name is made up, no money is taken, and everything stays in your own browser.

Real orders and accounts need the full version below.

![Home page with pink hibiscus powder bursting from behind a pouch](docs/shots/home.webp)

| Shop | Product |
|---|---|
| ![Shop page](docs/shots/shop.webp) | ![Product page](docs/shots/product.webp) |
| **Admin overview** | **Order page** |
| ![Admin overview](docs/shots/admin.webp) | ![Order page](docs/shots/order.webp) |

**Every herb and every recipe has its own 3D story.** Scroll, and the camera follows a trail of powder from one station to the next: the drying tray, the stone mortar, the sieve, the pan, the glass. At the end, someone uses it. They drink the golden milk, eat the roti, rub the henna in or brush on the face pack, and you can see how they like it. The people are drawn by the same small program. They are not photos, and the text never promises a cure.

![Turmeric falling through a sieve, a woman drinking golden milk with her eyes closed, and the same woman smiling with henna-red hair](docs/shots/mix.webp)

> This is a demo. The shop, orders and payments are not real. The product pictures were made with Google Gemini.

## What it does

**For shoppers**
- The home page opens with a burst of herb powder. Pick another colour and it bursts again in that colour, move the mouse to leave a trail, or scroll to pour it down the page
- Filter, sort, and search in English or Hindi
- Herb finder: three questions, then a short list
- 24 powders. Twelve joined in January 2027, chosen by how often people in India search for them on Google
- A full page for every herb: the 3D story from plant to powder, taste, uses, cautions and common questions
- Fourteen recipes that can add their herbs to the cart, each with a 3D scene that follows the steps as you scroll, and a button to show a short list instead
- Four guides, such as how to choose between reetha, shikakai and amla
- Three pack sizes with their own price and stock, and a true-to-size 3D heap of powder next to a teaspoon
- Side cart with discount codes, ready-made sets and a free delivery bar
- Delivery dates for every PIN code, which skip Sundays and national holidays
- Checkout with or without an account, cash on delivery
- A GST bill to print or save as PDF, with CGST and SGST or IGST, and an "Order again" button
- Returns: pick the packs, say what went wrong, and follow the answer on the order page
- Order tracking, cancelling, wishlist, and reviews from people who had the herb delivered

**For the shop owner**
- Sales chart, best sellers and low stock warnings
- Add and edit products, prices, stock, colours and pictures
- Move orders from Placed to Delivered, with the promised date and a label on late ones
- Approve or refuse returns, mark refunds, and put packs back on sale
- Approve reviews, create discount codes, read messages

**For marketing**
- A unique title and description on every page, which the admin can edit for each product
- Structured data for products, recipes, guides, questions and breadcrumbs, and a sitemap at `sitemap.php`
- Share pictures for WhatsApp and social media, and smaller pictures for phones
- Google Analytics 4 sales events: `view_item`, `add_to_cart`, `begin_checkout` and `purchase`. Add your ID as `ga4_id` in `includes/config.local.php`. Without an ID, nothing is tracked. Ask visitors for consent where the law needs it

## How it stays safe

- Prices and stock are always read from the database, never from the browser.
- Stock is locked while an order is placed, so two people cannot buy the last pack.
- Every form has a secret token, so other websites cannot send it.
- Passwords are hashed, and guessing is blocked after six tries. Changing a password logs out every other device.
- The browser may run only the shop's own scripts (Content Security Policy), so an injected script does nothing.
- Logins, sign-ups, orders, messages and discount codes are limited per visitor.
- On a public server, the admin account needs a secret setup code. No default password exists.
- Uploaded pictures are checked and redrawn, so a hidden script cannot get in.
- Orders open only for the buyer or an admin.

## Run it on your computer

1. Install [XAMPP](https://www.apachefriends.org/) and start **Apache** and **MySQL**.
2. Copy this folder to `C:\xampp\htdocs\cleanherbs`.
3. Open `http://localhost/phpmyadmin`, choose **Import**, and pick `database/cleanherbs.sql`. This replaces any older `cleanherbs_db`.
4. Open `http://localhost/cleanherbs/register.php` and create an account. **On your own computer, the first account becomes the admin.**

Product pictures need PHP's GD extension to upload. If uploading fails, remove the `;` before `extension=gd` in `php.ini` and restart Apache. Discount codes to try: `HERBS10` and `WASHDAY`. The shop address, GST number, rate and HSN codes on the bill are samples in `includes/config.php`. Ask an accountant before you use them for a real business.

**On a public server:** before you upload, copy `includes/config.local.example.php` to `includes/config.local.php`. Fill in the database login and a long, random `setup_code`. Register with that code to become the admin. Use HTTPS, and keep `config.local.php` out of GitHub. The `.htaccess` rules need Apache. On another server, block `includes`, `database`, `tests`, `tools`, `docs` and `.git` yourself.

If your database has a password, copy `includes/config.local.example.php` to `includes/config.local.php` and edit it.

## Test it

With a freshly imported database, run `node tests/shop-test.mjs http://localhost/cleanherbs/`. The 38 tests use the shop like real visitors: ordering, cancelling, two people racing for the last pack, forged forms, fake pictures, broken links, and the title and description of every page. Use a fresh database each time, because the tests reach the hourly limits.

## How it is made

Plain PHP 8.1 or newer with PDO, MySQL, and hand-written CSS and JavaScript. There is no framework and nothing to build. The fonts, [Mukta](https://fonts.google.com/specimen/Mukta) and [Rozha One](https://fonts.google.com/specimen/Rozha+One), are stored in `assets/fonts` under the SIL Open Font License, so no page waits for another company. The powder burst is `assets/js/burst.js`, the 3D stories are `assets/js/mix.js` and the powder heap is `assets/js/heap.js`. All three are small files with no 3D library. A scene has a top speed, so a hard scroll never makes it race. The person at the end is a second small program that loads while you watch the first steps. The herb stories are in `includes/making.php` and the recipes in `includes/recipes.php`. The burst waits for the first picture, and the scenes load once the page is quiet. Both pause when they are off screen. Devices that cannot show them get a still picture and a normal list of steps. `tools/make-preview.mjs` makes the GitHub preview from the running shop, with the test checkout and the admin demo. It compares 461 demo pages and actions with the real shop, and stops if one of them differs.

The first version was made in November 2025. It was rebuilt in January 2027 with AI coding tools.
