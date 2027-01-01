-- Clean Herbs: database structure and sample products.
-- Import this file in phpMyAdmin. It deletes any old cleanherbs_db first.

DROP DATABASE IF EXISTS cleanherbs_db;
CREATE DATABASE cleanherbs_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cleanherbs_db;
SET NAMES utf8mb4;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE login_attempts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  who CHAR(64) NOT NULL,
  tried_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY who_time (who, tried_at)
) ENGINE=InnoDB;

CREATE TABLE products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  hindi VARCHAR(120) NOT NULL DEFAULT '',
  latin VARCHAR(160) NOT NULL DEFAULT '',
  need ENUM('hair','skin','daily') NOT NULL,
  short_text VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  how_to_use TEXT NOT NULL,
  care TEXT NOT NULL,
  part VARCHAR(80) NOT NULL DEFAULT '',
  image VARCHAR(190) NOT NULL DEFAULT '',
  color_field CHAR(7) NOT NULL DEFAULT '#E6EBDD',
  color_pigment CHAR(7) NOT NULL DEFAULT '#4F6B2F',
  color_ink CHAR(7) NOT NULL DEFAULT '#1B2A12',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE product_sizes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  grams SMALLINT UNSIGNED NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY one_size (product_id, grams),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE coupons (
  code VARCHAR(30) PRIMARY KEY,
  kind ENUM('percent','flat') NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  min_total DECIMAL(10,2) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  number CHAR(9) NOT NULL UNIQUE,
  user_id INT UNSIGNED NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(80) NOT NULL,
  state VARCHAR(80) NOT NULL,
  pincode CHAR(6) NOT NULL,
  note VARCHAR(300) NOT NULL DEFAULT '',
  payment ENUM('cod','demo') NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  discount DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  coupon VARCHAR(30) NULL,
  status ENUM('Placed','Packed','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Placed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY by_user (user_id), KEY by_time (created_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Name and price are copied, so an old order never changes when a product does.
CREATE TABLE order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  size_id INT UNSIGNED NULL,
  name VARCHAR(120) NOT NULL,
  grams SMALLINT UNSIGNED NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (size_id) REFERENCES product_sizes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  body VARCHAR(600) NOT NULL,
  status ENUM('waiting','shown','hidden') NOT NULL DEFAULT 'waiting',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY one_each (product_id, user_id),
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE wishlist (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  body VARCHAR(1500) NOT NULL,
  done TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO products (slug, name, hindi, latin, need, part, featured, image, color_field, color_pigment, color_ink, short_text, description, how_to_use, care) VALUES
('moringa','Moringa','सहजन','Moringa oleifera','daily','Leaf',1,'moringa.webp','#D3DAB4','#5F8F1F','#23380B','Bright green leaf powder for smoothies, dal and dough.','Moringa leaves are dried in the shade to hold their green, then ground fine. The taste is fresh and grassy, a little like spinach, so it disappears easily into food you already make.','Stir one teaspoon into a smoothie, dal or soup after you take it off the heat. You can also knead it into roti dough.','Keep it in the dark. Sunlight turns the green to brown.'),
('hibiscus','Hibiscus','गुड़हल','Hibiscus rosa-sinensis','hair','Flower',1,'hibiscus.webp','#EBC9CC','#B3124F','#4A0620','Deep pink petals, ground for hair masks and tea.','Whole hibiscus petals, dried and ground. In Indian homes it is mixed into hair packs for softness and shine. It gives water a strong pink colour within seconds.','For hair, mix two tablespoons with curd to a smooth paste. Leave it on for 20 minutes, then rinse. For tea, steep half a teaspoon in hot water.','It can stain light towels and fabric. Use an old towel.'),
('amla','Amla','आंवला','Phyllanthus emblica','hair','Fruit',1,'amla.webp','#E1D8B3','#A8922A','#3D350B','Sour Indian gooseberry for hair oil, packs and chutney.','Amla is sliced, dried and ground without the seed. It is sharp, sour and slightly sweet at the end. People use it both in the kitchen and in hair care.','For hair, warm one tablespoon in coconut oil on a low flame, cool and strain. In food, add half a teaspoon to chutney or buttermilk.','It picks up moisture quickly. Always use a dry spoon.'),
('ashwagandha','Ashwagandha','अश्वगंधा','Withania somnifera','daily','Root',1,'ashwagandha.webp','#E4D5BF','#B98D57','#422C12','Earthy root powder, usually taken with warm milk.','Ashwagandha root has a strong, earthy smell and a slightly bitter taste. It has a long history in Ayurveda, where it is most often taken with milk in the evening.','Stir a quarter to half a teaspoon into warm milk. Add honey once it has cooled a little.','Not for use in pregnancy. Ask a doctor first if you take regular medicine or have a thyroid condition.'),
('triphala','Triphala','त्रिफला','Amla, bibhitaki and haritaki','daily','Three fruits',0,'triphala.webp','#DFCDB5','#8A5A33','#3A2110','The classic mix of three dried fruits, in equal parts.','Triphala means three fruits: amla, bibhitaki and haritaki. They are ground separately, then mixed in equal parts. Expect a taste that is sour, bitter and sweet in turn.','Stir half a teaspoon into warm water and drink it before bed.','Start with a small amount. Ask a doctor first if you are pregnant or take regular medicine.'),
('reetha','Reetha','रीठा','Sapindus mukorossi','hair','Fruit shell',0,'reetha.webp','#E5CCAD','#B06A2C','#46240A','Soapnut shells that make a gentle, natural lather.','Reetha shells contain natural soap. Mixed with water, the powder makes a soft foam that people have used to wash hair, wool and silk for generations.','Soak two tablespoons in a cup of warm water for 15 minutes. Strain it, and wash your hair with the liquid.','For outside use only. It stings, so keep it out of your eyes.'),
('turmeric','Turmeric','हल्दी','Curcuma longa','skin','Root',1,'turmeric.webp','#EFD49B','#E29A00','#4A3000','Golden haldi for the kitchen and for ubtan.','Turmeric fingers are boiled, dried and ground. The colour is a deep gold, and the smell is warm and peppery. Good for curry, and just as good in a wedding-style ubtan.','For ubtan, mix half a teaspoon with two tablespoons of gram flour and some milk. Leave it on for 10 minutes, then rinse.','It stains skin for a few hours and clothes for longer.'),
('neem','Neem','नीम','Azadirachta indica','skin','Leaf',1,'neem.webp','#CCD9C0','#3F7A38','#14300F','Very bitter leaf powder for face and scalp packs.','Neem leaves are picked, washed, shade-dried and ground. It is known for being bitter, and for its place in Indian skin care.','Mix one tablespoon with rose water. Spread it thinly, leave it for 10 minutes and rinse before it dries hard.','For outside use only. Try it on your inner arm first.'),
('shikakai','Shikakai','शिकाकाई','Senegalia rugata','hair','Pod',0,'shikakai.webp','#DFCBBC','#7C4A34','#351A10','Ground pods for a mild, traditional hair wash.','Shikakai means fruit for hair. The pods are dried and ground into a soft brown powder that cleans without stripping. It is often mixed with reetha and amla.','Mix three tablespoons with warm water to a thin paste. Massage it into wet hair and rinse well.','For outside use only. Keep it out of your eyes.'),
('rose','Rose petal','गुलाब','Rosa damascena','skin','Petal',0,'rose.webp','#EDC9CC','#D2607A','#541625','Soft pink petals with a real rose smell.','Dried damask rose petals, ground to a soft pink powder. The smell comes from the flower alone. Nothing is added to make it stronger.','Mix one tablespoon with curd or milk for a simple face pack. A pinch also works well in kheer and lassi.','The smell fades with air, so close the pouch tightly.'),
('tulsi','Tulsi','तुलसी','Ocimum tenuiflorum','daily','Leaf',0,'tulsi.webp','#D5D7BD','#6A7B3C','#262E12','Holy basil for tea, kadha and everyday cooking.','Tulsi grows in courtyards all over India. The dried leaf is peppery and slightly sweet, with a smell close to clove.','Steep half a teaspoon in hot water for five minutes. Add ginger and honey for a simple kadha.','Ask a doctor first if you take blood-thinning medicine.'),
('safed-musli','Safed musli','सफेद मूसली','Chlorophytum borivilianum','daily','Root',0,'safed-musli.webp','#DBD4C6','#A59A85','#39342A','A pale, mild root powder, taken with milk.','Safed musli is a white root that is peeled, dried and ground. The powder is pale, mild and almost creamy, which makes it easy to mix.','Stir half a teaspoon into warm milk once a day.','Not for use in pregnancy. Ask a doctor first if you take regular medicine.');

INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT id, 100, CASE slug WHEN 'moringa' THEN 210 WHEN 'hibiscus' THEN 180 WHEN 'amla' THEN 199 WHEN 'ashwagandha' THEN 220 WHEN 'triphala' THEN 140 WHEN 'reetha' THEN 130 WHEN 'turmeric' THEN 120 WHEN 'neem' THEN 150 WHEN 'shikakai' THEN 145 WHEN 'rose' THEN 240 WHEN 'tulsi' THEN 165 ELSE 499 END, 40 FROM products;
INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT product_id, 250, ROUND(price * 2.2 / 5) * 5 - 1, 25 FROM product_sizes WHERE grams = 100;
INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT product_id, 500, ROUND(price * 4 / 10) * 10 - 1, 12 FROM product_sizes WHERE grams = 100;
UPDATE product_sizes SET stock = 4 WHERE grams = 500 AND product_id = (SELECT id FROM products WHERE slug = 'hibiscus');
UPDATE product_sizes SET stock = 0 WHERE grams = 500 AND product_id = (SELECT id FROM products WHERE slug = 'rose');

INSERT INTO coupons (code, kind, amount, min_total) VALUES ('HERBS10', 'percent', 10, 300), ('WASHDAY', 'flat', 50, 400);
