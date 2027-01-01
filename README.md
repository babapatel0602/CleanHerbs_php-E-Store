# Clean Herbs

A full online shop for Ayurvedic powders, built with PHP and MySQL. Every page takes its colour from the herb it shows.

**[Open the live preview](https://babapatel0602.github.io/CleanHerbs_php-E-Store/)** to browse, search, use the herb finder and fill a cart. Checkout, accounts and the admin area need the full version below.

![Home page with the moringa pouch on a green background](docs/shots/home.webp)

| Shop | Product |
|---|---|
| ![Shop page](docs/shots/shop.webp) | ![Product page](docs/shots/product.webp) |
| **Admin overview** | **Order page** |
| ![Admin overview](docs/shots/admin.webp) | ![Order page](docs/shots/order.webp) |

> This is a demo. The shop, orders and payments are not real. The product pictures were made with Google Gemini.

## What it does

**For shoppers**
- Pick a colour on the home page and the whole page changes to that herb
- Filter, sort, and search in English or Hindi
- Herb finder: three questions, then a short list
- Six recipes that can add their herbs to the cart
- Three pack sizes with their own price and stock
- Side cart with discount codes, ready-made sets and a free delivery bar
- Checkout with or without an account, cash on delivery
- Order tracking, cancelling, wishlist, and reviews from people who had the herb delivered

**For the shop owner**
- Sales chart, best sellers and low stock warnings
- Add and edit products, prices, stock, colours and pictures
- Move orders from Placed to Delivered
- Approve reviews, create discount codes, read messages

**For marketing**
- Product and recipe facts for Google (price, stock, rating, breadcrumbs, steps), clean titles and descriptions, and a sitemap at `sitemap.php`
- Share pictures for WhatsApp and social media
- Google Analytics 4 sales events: `view_item`, `add_to_cart`, `begin_checkout` and `purchase`. Add your ID as `ga4_id` in `includes/config.local.php`. Without an ID, nothing is tracked. Ask visitors for consent where the law needs it

## How it stays safe

- Prices and stock are always read from the database, never from the browser.
- Stock is locked while an order is placed, so two people cannot buy the last pack.
- Every form has a secret token, so other websites cannot send it.
- Passwords are hashed, and guessing is blocked after six tries.
- Uploaded pictures are checked and redrawn, so a hidden script cannot get in.
- Orders open only for the buyer or an admin.

## Run it on your computer

1. Install [XAMPP](https://www.apachefriends.org/) and start **Apache** and **MySQL**.
2. Copy this folder to `C:\xampp\htdocs\cleanherbs`.
3. Open `http://localhost/phpmyadmin`, choose **Import**, and pick `database/cleanherbs.sql`. This replaces any older `cleanherbs_db`.
4. Open `http://localhost/cleanherbs/register.php` and create an account. **The first account becomes the admin.** On a public server, do this before you share the link.

Product pictures need PHP's GD extension to upload. If uploading fails, remove the `;` before `extension=gd` in `php.ini` and restart Apache. Discount codes to try: `HERBS10` and `WASHDAY`.

If your database has a password, copy `includes/config.local.example.php` to `includes/config.local.php` and edit it.

## Test it

With a freshly imported database, run `node tests/shop-test.mjs http://localhost/cleanherbs/`. The 21 tests use the shop like real visitors: ordering, cancelling, two people racing for the last pack, forged forms and fake pictures.

## How it is made

Plain PHP 8.1 or newer with PDO, MySQL, and hand-written CSS and JavaScript. There is no framework and nothing to build. `tools/make-preview.mjs` makes the GitHub preview from the running shop.

The first version was made in November 2025. It was rebuilt in January 2027 with AI coding tools.
