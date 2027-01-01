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
  seo_title VARCHAR(70) NOT NULL DEFAULT '',
  seo_text VARCHAR(170) NOT NULL DEFAULT '',
  taste VARCHAR(120) NOT NULL DEFAULT '',
  looks VARCHAR(80) NOT NULL DEFAULT '',
  story TEXT NULL,
  uses TEXT NULL,
  faq TEXT NULL,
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
  expected_by DATE NULL DEFAULT NULL,
  bill VARCHAR(16) NULL UNIQUE,
  billed_at TIMESTAMP NULL DEFAULT NULL,
  delivered_at TIMESTAMP NULL DEFAULT NULL,
  refunded DECIMAL(10,2) NOT NULL DEFAULT 0,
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

CREATE TABLE order_returns (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL UNIQUE,
  reason ENUM('torn','wrong','missing') NOT NULL,
  note VARCHAR(500) NOT NULL DEFAULT '',
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('Asked','Approved','Refused','Refunded') NOT NULL DEFAULT 'Asked',
  answer VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  answered_at TIMESTAMP NULL DEFAULT NULL,
  refunded_at TIMESTAMP NULL DEFAULT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE return_items (
  return_id INT UNSIGNED NOT NULL,
  item_id INT UNSIGNED NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (return_id, item_id),
  FOREIGN KEY (return_id) REFERENCES order_returns(id) ON DELETE CASCADE,
  FOREIGN KEY (item_id) REFERENCES order_items(id) ON DELETE CASCADE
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
('safed-musli','Safed musli','सफेद मूसली','Chlorophytum borivilianum','daily','Root',0,'safed-musli.webp','#DBD4C6','#A59A85','#39342A','A pale, mild root powder, taken with milk.','Safed musli is a white root that is peeled, dried and ground. The powder is pale, mild and almost creamy, which makes it easy to mix.','Stir half a teaspoon into warm milk once a day.','Not for use in pregnancy. Ask a doctor first if you take regular medicine.'),
-- Added in January 2027, chosen from what people in India search for most
('shatavari','Shatavari','शतावरी','Asparagus racemosus','daily','Root',0,'shatavari.webp','#DCD5C2','#B9A274','#3E3018','Mild, slightly sweet root powder for warm milk.','Shatavari is the root of a climbing plant related to asparagus. It is peeled, dried and ground to a pale cream powder. The taste is mild and a little sweet, so it is one of the easier roots to drink.','Stir half a teaspoon into warm milk and simmer it for three minutes. Sweeten it with a date or some jaggery.','Do not use it if you are allergic to asparagus. Ask a doctor first if you are pregnant or breastfeeding, have a hormone-sensitive condition or kidney trouble, or take regular medicine.'),
('mulethi','Mulethi','मुलेठी','Glycyrrhiza glabra','daily','Root',0,'mulethi.webp','#E2D4B2','#C7A34B','#3F2F08','Liquorice root, naturally sweet, for tea and face packs.','Mulethi is liquorice root, the sweet stick many of us chewed as children. Ground fine, it sweetens tea without sugar. It is also used in simple face packs.','Add a quarter teaspoon to two cups of tea or hot water. For a face pack, mix one teaspoon with rose water, leave it for ten minutes and rinse.','Use small amounts, and not every day. Do not take it if you are pregnant, or have high blood pressure, low potassium, or heart, kidney or liver disease. Ask a doctor first if you take regular medicine.'),
('cinnamon','Cinnamon','दालचीनी','Cinnamomum cassia','daily','Bark',0,'cinnamon.webp','#E2C9B2','#A8561F','#421C0A','Warm, sweet bark powder for chai, milk and baking.','Cinnamon is the inner bark of a small evergreen tree. It is dried in rolls and ground just before packing. The smell is warm and sweet, and a pinch is enough for a cup.','Add a pinch to chai, coffee or warm milk. In baking and kheer, use a quarter to half a teaspoon for four people.','Keep to small cooking amounts. Ask a doctor before having more if you are pregnant, have liver trouble, or take blood thinners or diabetes medicine.'),
('beetroot','Beetroot','चुकंदर','Beta vulgaris','daily','Root',0,'beetroot.webp','#EDCBCC','#A2183C','#3F0519','Deep red root powder that turns dough and drinks pink.','Fresh beetroot is sliced, dried and ground to a deep red powder. It tastes mild, sweet and a little earthy. Use it to colour rotis, raita, smoothies and icing without food colouring.','Knead one and a half tablespoons into two cups of flour for pink rotis. For drinks, stir half a teaspoon into buttermilk or a smoothie.','It pulls in water, so keep the pouch closed and use a dry spoon. Ask a doctor before using it daily if you get kidney stones, or take medicine for blood pressure or diabetes.'),
('methi','Methi','मेथी दाना','Trigonella foenum-graecum','daily','Seed',0,'methi.webp','#E3D8B3','#BF9A3C','#403204','Roasted fenugreek seed powder for thepla, dal and hair packs.','Methi seeds are roasted lightly and ground to a golden powder. The taste is nutty and bitter, so a little goes a long way. It works in the kitchen and in hair packs.','Add half a teaspoon to dal, sambar or thepla dough. For hair, soak two tablespoons in curd for an hour, apply for 20 minutes and rinse.','Keep to normal cooking amounts if you are pregnant. Ask a doctor first if you take diabetes medicine or blood thinners. Avoid it if you are allergic to peanuts or chickpeas.'),
('bhringraj','Bhringraj','भृंगराज','Eclipta prostrata','hair','Leaf',0,'bhringraj.webp','#D3D4C7','#6B6A33','#1D2812','The classic leaf for home-made hair oil.','Bhringraj is a small plant with white, daisy-like flowers that grows in wet fields. The leaves are dried and ground to an olive-green powder. For generations it has been warmed in oil and massaged into the hair.','Warm three tablespoons in a cup of coconut oil on a very low flame for five minutes. Cool, strain and massage it into your scalp.','For outside use only. Test the oil on your inner arm first. Heat oil on a very low flame, and keep children away from it.'),
('indigo','Indigo','नील','Indigofera tinctoria','hair','Leaf',0,'indigo.webp','#C9D6D9','#44706E','#12282E','Green leaf powder that turns blue, for dark shades after henna.','Indigo is the leaf behind blue denim. The powder is green and turns blue when it is mixed with water. Used after henna, it takes hair to a deep brown or black, with no ammonia.','Colour with henna first. The next day, mix indigo with warm water, wait ten minutes, apply it at once and rinse after an hour.','For outside use only. Test it on your inner arm and on a hidden strand two days before. Keep it out of your eyes, wear gloves, and use the paste as soon as it is ready.'),
('henna','Henna','मेहंदी','Lawsonia inermis','hair','Leaf',0,'henna.webp','#D8D6B5','#8E8A35','#2C330B','Fine mehndi leaf powder for a warm red-brown.','This is plain henna leaf, sieved extra fine for hair. Mixed with warm tea and rested for two hours, it colours hair a warm red-brown. There is no PPD, ammonia or metal salt in it.','Mix eight tablespoons with warm black tea to a thick paste. Rest it for two hours, apply with gloves, and rinse after one to two hours.','For outside use only. Never use it if you or your family have G6PD deficiency, and never on babies. Test it on your inner arm two days before, and wear gloves.'),
('brahmi','Brahmi','ब्राह्मी','Bacopa monnieri','hair','Leaf',0,'brahmi.webp','#CCDAC7','#6F8F4B','#12301B','Soft green leaf powder for a cooling head massage.','Brahmi is a small creeping plant with thick little leaves that grows beside water. The leaves are dried and ground to a soft green powder. It is best known in hair oil for a slow evening head massage.','Warm two tablespoons in a cup of coconut or sesame oil on a very low flame for five minutes. Cool it, strain it and massage it in.','For outside use only. Test the oil on your inner arm first. Heat oil on a very low flame, and keep children away from it.'),
('manjistha','Manjistha','मंजिष्ठा','Rubia cordifolia','skin','Root',0,'manjistha.webp','#E4C8B8','#A8452A','#43120A','Brick-red root powder for face packs.','Manjistha is a climbing plant with thin red roots that were once used to dye cloth. Dried and ground, they make a brick-red powder. In skin care it is mixed into simple face packs, a teaspoon at a time.','Mix one teaspoon with two tablespoons of curd or gram flour paste. Leave a thin layer on for ten minutes, then rinse.','For outside use only. Test it on your inner arm a day before. It can tint fair skin for a few hours, and it stains cloth. Do not use it if you are pregnant.'),
('multani-mitti','Multani mitti','मुल्तानी मिट्टी','Fuller’s earth','skin','Clay',0,'multani-mitti.webp','#E6D5BE','#C0A070','#43300F','Soft natural clay for oily skin and summer face packs.','Multani mitti is the one thing here that never grew. It is a soft natural clay, dried, crushed and sieved very fine. It soaks up oil, which makes it the classic face pack for hot, sticky months.','Mix two tablespoons with rose water to a smooth paste. Leave a thin layer on for ten minutes, and rinse before it dries fully.','For outside use only. Do not eat it. Rinse it before it dries hard, keep it out of your eyes, and try not to breathe in the dust while you mix it.'),
('orange-peel','Orange peel','संतरे का छिलका','Citrus reticulata','skin','Peel',0,'orange-peel.webp','#EDCBA4','#DE8A20','#4F2502','Bright, fresh-smelling peel powder for face packs.','The peel of ripe oranges is washed, dried and ground to a bright orange powder. It smells like a just-peeled santra. A teaspoon wakes up a plain curd, clay or gram flour pack.','Mix one teaspoon with two tablespoons of curd. Leave it on for ten minutes, massage gently with wet hands and rinse.','For outside use only. Test it on your inner arm first. Use it in the evening, rinse it off well, and keep it away from your eyes and from broken skin.');

-- Longer text for every product page
UPDATE products SET seo_title = 'Moringa Powder (Sahjan): Uses, Price and Recipes', seo_text = 'Shade-dried moringa leaf powder in 100, 250 and 500 g packs. See how it tastes, how to add it to roti, dal and smoothies, and how to keep it green.', taste = 'Fresh and grassy, like spinach with a light bite', looks = 'Bright leaf green',
  story = 'Moringa oleifera is the tree behind drumsticks, the long pods that go into sambar. The small round leaves are eaten too, and cooks across India have added them to dal, sabzi and flatbread for generations. Drying and grinding the leaf turns a vegetable that wilts in a day into one that keeps for months.

Colour is the quickest way to judge moringa powder. Leaves dried slowly in the shade stay bright green and smell like fresh hay. Leaves dried in strong sun turn olive or brown and smell flat. The powder should be fine enough to disappear into dough, with no hard bits of stem. One level teaspoon is about 3 grams, so a 100 g pack holds around 30 teaspoons.',
  uses = 'Roti and paratha: Knead one tablespoon into two cups of flour. The dough turns soft green and tastes only slightly of leaf.
Dal and soup: Stir in a teaspoon after you turn off the heat, so the colour stays bright.
Smoothies: Blend half a teaspoon with banana, curd and a little honey. Add more once you know you like it.
Chutney: Mix a teaspoon into coconut or peanut chutney for colour and a gentle bitterness.',
  faq = 'What does moringa powder taste like?|Like mild spinach with a slightly sharp finish. In dal, dough or a banana smoothie, most people barely notice it.
How much should I use?|Start with half a teaspoon in food and go up to one teaspoon. A heaped spoon in plain water tastes very grassy.
Can I cook moringa powder?|Yes, but add it near the end. Long boiling dulls the colour and the fresh smell.
Why has my powder turned brown?|Light, air and moisture fade it. Close the pouch tightly and keep it in a dark cupboard.',
  care = 'Keep it in the dark, because sunlight turns the green to brown. If you are pregnant, breastfeeding or take regular medicine, ask a doctor before using it daily.' WHERE slug = 'moringa';

UPDATE products SET seo_title = 'Hibiscus Powder (Gudhal) for Hair Masks and Tea', seo_text = 'Deep pink hibiscus petal powder in 100, 250 and 500 g packs. Learn how to mix a simple hair mask with curd, brew iced tea and avoid stains.', taste = 'Tart and lightly floral', looks = 'Deep pink to magenta',
  story = 'Hibiscus grows in gardens and temple courtyards all over India, where it is called gudhal, jaswand or japa. The red flowers are offered in puja, and the petals have a long place in home hair care. People crush them fresh with curd or warm them in coconut oil. The dried powder does the same job without a flowering plant outside the window.

Good hibiscus powder is a strong pink, not brown. Drop a pinch in warm water and the colour should spread within seconds. The colour reacts to sour things, so a squeeze of lime turns it a brighter red. That makes iced tea fun to serve, and it is an easy way to see that the petals still have life in them.',
  uses = 'Hair mask: Mix two tablespoons with curd to a smooth paste. Leave it on for 20 minutes, then rinse well.
Hair oil: Warm two tablespoons in a cup of coconut oil on a very low flame for five minutes. Cool it, strain it and bottle it.
Iced tea: Steep two teaspoons in two cups of hot water for eight minutes. Strain, chill and add lime.
Natural colour: A pinch tints icing, lassi or raita pink without food colouring.',
  faq = 'Will hibiscus powder colour my hair?|It is not a dye. On very light, grey or bleached hair it can leave a pink tint, so test one strand first.
How often can I use the hair mask?|Once a week is plenty for most people. Stop if your scalp feels dry or itchy.
Is it hard to wash out?|It can feel a little gritty. Sieve the powder, mix it with curd, and rinse with plenty of water before it dries.
Can I drink hibiscus tea every day?|Treat it as an occasional drink. It may lower blood pressure and blood sugar, so ask a doctor first if you take medicine for either.',
  care = 'It can stain light towels and fabric, so use an old one. Do not drink it if you are pregnant or breastfeeding. Ask a doctor first if you take medicine for blood pressure or diabetes.' WHERE slug = 'hibiscus';

UPDATE products SET seo_title = 'Amla Powder (Gooseberry) for Hair and Food', seo_text = 'Sour amla fruit powder, ground without the seed, in 100, 250 and 500 g packs. Use it in hair oil, hair packs, chutney and buttermilk.', taste = 'Sharp, sour and slightly sweet at the end', looks = 'Pale olive to beige',
  story = 'Amla is the small green fruit you see in winter markets, piled up next to the guavas. Fresh, it is so sour that most people eat it as murabba, pickle or candy. Dried and powdered, it keeps that sharp taste and can be used all year. It is also one of the three fruits in triphala.

The powder is made from the flesh only, because the seed makes it woody. The colour should be pale olive or beige. A dark brown powder has usually been dried too hot or kept too long. Amla also reacts with iron. That is why old recipes for darkening hair mix it in an iron kadhai, and why you should use a steel or glass bowl when you do not want that.',
  uses = 'Hair oil: Warm one tablespoon in half a cup of coconut oil on a low flame. Let it cool, then strain it.
Hair pack: Mix it with curd, or with reetha and shikakai for a full wash-day mix.
Chutney: Half a teaspoon gives coriander chutney a clean sourness, so you can skip the lemon.
Buttermilk: Whisk a pinch into chaas with roasted cumin and black salt.',
  faq = 'Does amla powder darken hair?|Used in a steel or glass bowl, no. Mixed in an iron pan it turns very dark and can deepen the shade of dark hair a little.
Is it the same amla that goes into triphala?|Yes. Triphala mixes amla with bibhitaki and haritaki in equal parts.
Why does the powder clump?|It pulls water from the air. Break small clumps with a fork. Throw the powder away if you see mould or it smells musty.
Can I use amla on my face?|It is quite acidic and can sting. Mix it with plenty of curd or gram flour, and test it on your inner arm first.',
  care = 'It picks up moisture quickly, so always use a dry spoon. If you take regular medicine, ask a doctor before using it daily.' WHERE slug = 'amla';

UPDATE products SET seo_title = 'Ashwagandha Powder: Taste, How to Use and Safety', seo_text = 'Earthy ashwagandha root powder in 100, 250 and 500 g packs. Read how it is taken with warm milk, what it tastes like and who should avoid it.', taste = 'Earthy and bitter', looks = 'Light beige',
  story = 'Ashwagandha is a small shrub that grows in the drier parts of India, including Madhya Pradesh and Rajasthan. The part used is the root. Its name comes from the Sanskrit words for horse and smell, and one sniff of the fresh root explains why. Ayurveda has used it for centuries, usually at night, with milk and something sweet.

The powder is light beige and very fine. It does not dissolve, so it settles at the bottom of the cup unless you stir it well or simmer it for a few minutes. The bitterness is real. Warm milk, cardamom, dates or a spoon of ghee all soften it. This is one of the stronger herbs in the shop, so please read the safety notes before you start.',
  uses = 'Warm milk: Simmer a quarter teaspoon in a cup of milk for three minutes. Add cardamom, and honey once it cools a little.
With ghee: Mix a quarter teaspoon with half a teaspoon of ghee and some jaggery. Follow it with warm milk or water.
Date shake: Blend a quarter teaspoon with two dates, milk and a pinch of cinnamon.
Laddoo: Add one teaspoon to a batch of ten dry-fruit laddoos.',
  faq = 'How much ashwagandha powder do people use?|The usual household amount is a quarter to half a teaspoon a day, with food. Taking more does not make it work sooner.
When is the best time to take it?|Most people have it in the evening with milk, because it can make some people sleepy.
Who should not take ashwagandha?|Do not take it if you are pregnant or breastfeeding, or have a thyroid or autoimmune condition. Stop before surgery. Ask a doctor first if you take medicine for diabetes, blood pressure, sleep, seizures, immunity or thyroid.
Can I take it for a long time?|Studies have mostly looked at up to three months. Stop and see a doctor if you notice yellow eyes or skin, dark urine or unusual tiredness.',
  care = 'Do not use it if you are pregnant or breastfeeding, or have a thyroid or autoimmune condition. Ask a doctor first if you take regular medicine or have had liver problems.' WHERE slug = 'ashwagandha';

UPDATE products SET seo_title = 'Triphala Powder: What It Is and How to Take It', seo_text = 'Triphala powder made with equal parts amla, bibhitaki and haritaki. See how it tastes, how to take it with warm water and who should avoid it.', taste = 'Sour, bitter and sweet in turn', looks = 'Warm brown',
  story = 'Triphala simply means three fruits. Amla is sour, bibhitaki is drying on the tongue and haritaki is bitter. Each one is dried and ground separately, because they have different textures, and then mixed in equal parts. It is one of the best-known recipes in Ayurveda, and the one exception to our single-herb rule.

The taste surprises people. It starts sour, turns bitter, and leaves a faint sweetness when you drink water afterwards. Most people have it plain, in warm water, at night. The powder settles quickly, so stir it just before you drink. If you dislike the grit, leave it to soak for a few hours and strain it through a cloth.',
  uses = 'Warm water: Stir half a teaspoon into half a cup of warm water and drink it after dinner.
Overnight soak: Leave half a teaspoon in a glass of water all night. Strain it in the morning and drink the clear liquid.
With honey: Mix a quarter teaspoon with a teaspoon of honey if you find the taste too strong.
Hair rinse: Steep one tablespoon in two cups of hot water. Cool it, strain it and pour it through clean hair.',
  faq = 'Which fruits are in triphala?|Amla (Phyllanthus emblica), bibhitaki (Terminalia bellirica) and haritaki (Terminalia chebula), in equal parts by weight.
What time should I take it?|After dinner is the most common time. Try it first on a day when you can stay at home, because it can loosen the stomach.
Can children take triphala?|Ask a doctor first. This pack is meant for adults.
Can I take it every day?|Many people take it for a few weeks and then take a break. If you have stomach pain, diarrhoea or an ongoing condition, see a doctor instead.',
  care = 'It can loosen the stomach, so start with a small amount. Do not use it if you are pregnant, breastfeeding or have diarrhoea. Ask a doctor first if you take blood thinners or other regular medicine.' WHERE slug = 'triphala';

UPDATE products SET seo_title = 'Reetha Powder (Soapnut): Natural Hair Wash', seo_text = 'Soapnut shell powder in 100, 250 and 500 g packs. Learn how to make a gentle reetha hair wash at home, and how to use it for wool and silk.', taste = 'Sharp, fruity smell. Not for eating', looks = 'Tan to light brown',
  story = 'Reetha, also called aritha or soapnut, is the dried shell of a small round fruit. The shell is full of saponins, which are natural substances that foam in water and lift oil. Long before bottled shampoo, families soaked a handful of reetha overnight and washed their hair with it in the morning. It is still used to clean silver, silk and wool.

The foam is softer and smaller than shampoo foam, and that is normal. It cleans without bubbling up. Because it removes oil well, reetha can leave hair feeling dry if you use it alone. Most people mix it with amla or shikakai, or put a little oil in their hair the night before.',
  uses = 'Hair wash: Soak two tablespoons in a cup of warm water for 15 minutes. Strain it, pour the liquid on wet hair and massage.
Wash-day mix: Use equal parts reetha, shikakai and amla. Soak them overnight in a steel bowl and strain well.
Wool and silk: Swish one tablespoon in half a bucket of cool water. Dip the cloth, squeeze it gently and rinse.
Silver: Rub a little of the strained liquid on silver with a soft cloth. Rinse and dry it.',
  faq = 'Does reetha lather like shampoo?|Less. You get a light, soft foam. More foam does not mean cleaner hair.
Will it sting my eyes?|Yes, quite a lot. Tilt your head back, keep your eyes closed, and rinse with plain water at once if any gets in.
Can I use it on coloured hair?|Test a hidden strand first, because a strong cleaner can fade some colours.
How long does the liquid keep?|Use it the same day. It has no preservative, so it spoils quickly.',
  care = 'For outside use only. It stings, so keep it out of your eyes. Keep the pouch away from children.' WHERE slug = 'reetha';

UPDATE products SET seo_title = 'Turmeric Powder (Haldi) for Cooking and Ubtan', seo_text = 'Golden haldi powder in 100, 250 and 500 g packs. Use it in curry, golden milk and ubtan, with simple recipes and tips to avoid stains.', taste = 'Warm, earthy and peppery', looks = 'Deep gold',
  story = 'No Indian kitchen runs without haldi. It goes into the tempering for dal, onto fish before frying, and into warm milk on a cold night. It is also at the centre of the haldi ceremony before a wedding. Turmeric is a root, a cousin of ginger, and when you snap a fresh finger the inside is bright orange.

To make the powder, the fingers are boiled, dried until they snap, and ground. Good turmeric smells warm, a little like pepper and orange peel. Raw turmeric tastes harsh, so give it half a minute in hot oil before you add anything watery. Be careful with powder that looks unnaturally bright or leaves a chalky streak, because cheap turmeric is sometimes coloured artificially.',
  uses = 'Everyday cooking: Half a teaspoon is enough for a dal or sabzi for four people.
Golden milk: Simmer half a teaspoon in a cup of milk with cinnamon and a pinch of black pepper.
Ubtan: Mix half a teaspoon with two tablespoons of gram flour and some milk. Leave it on for ten minutes and rinse.
Rice and pickles: It gives lemon rice and pickles their colour as well as their flavour.',
  faq = 'How do I remove a turmeric stain?|Wash the cloth with detergent straight away, then dry it in the sun. Sunlight fades turmeric better than most stain removers.
Will ubtan turn my face yellow?|It can for a few hours. Use only a pinch, and wipe your skin with a little milk or oil before you rinse.
Should I add black pepper?|Many recipes do. Pepper helps the body take in more curcumin, the main yellow compound in turmeric.
Is turmeric safe for everyone?|The amounts used in cooking are fine for most people. Large daily amounts are different, so ask a doctor first, especially if you are pregnant or take blood thinners.',
  care = 'It stains skin for a few hours and clothes for longer. Keep to normal cooking amounts. Ask a doctor before taking more, especially if you are pregnant, take blood thinners or have gallbladder trouble.' WHERE slug = 'turmeric';

UPDATE products SET seo_title = 'Neem Powder for Face Packs and Scalp Care', seo_text = 'Shade-dried neem leaf powder in 100, 250 and 500 g packs. Learn how to mix a simple face or scalp pack, how long to leave it on and what to avoid.', taste = 'Very bitter, with a strong green smell. Not for eating', looks = 'Dark green',
  story = 'Neem trees line village roads across India, and almost every part of them has a use. People bathe with the leaves, keep dried leaves between clothes and in stored grain to keep insects away, and use the twigs as toothbrushes. The leaf is also what many people reach for when they want a simple face pack.

The powder is dark green and very bitter, so keep it off your lips. It dries fast and hard on the skin. That tight feeling is not a sign that it is working better. It only means the pack is pulling water from your skin, so rinse while it is still slightly damp. Rose water, curd or aloe gel make it gentler.',
  uses = 'Face pack: Mix one tablespoon with rose water. Leave a thin layer on for 10 minutes, then rinse before it dries hard.
With other herbs: Add a teaspoon of rose petal powder, or a pinch of turmeric and some gram flour.
Scalp pack: Mix two tablespoons with curd. Leave it on the scalp for 15 minutes and wash it out well.
Cupboards: Tie two spoons in a thin cloth and keep it among your woollens. Change it every few months.',
  faq = 'Can I eat neem powder?|No. This pack is for skin and hair only. Swallowing neem is not safe for children or during pregnancy, so keep it out of reach.
How often can I use a neem face pack?|Once a week is enough for most skin. Skip it if your skin is dry, broken or irritated.
Does neem help with acne?|It is a traditional choice for oily skin, but it is not a medicine. See a skin doctor if acne is painful or lasts a long time.
Does the smell stay?|It fades after you rinse. A few drops of rose water in the pack also help.',
  care = 'For outside use only. Test it on your inner arm first. Keep it away from your eyes and from children, and do not swallow it.' WHERE slug = 'neem';

UPDATE products SET seo_title = 'Shikakai Powder for a Mild, Natural Hair Wash', seo_text = 'Ground shikakai pods in 100, 250 and 500 g packs. Mix with warm water for a low-foam hair wash, alone or with reetha and amla.', taste = 'Tangy smell. Not for eating', looks = 'Reddish brown',
  story = 'Shikakai is a climbing shrub from central and southern India. Its name is often translated as fruit for the hair, and the dried pods have been used that way for centuries. Like reetha, they contain natural cleansers. Unlike reetha, they are mildly acidic and make very little foam, so hair tends to feel smooth rather than squeaky.

The powder is reddish brown with a tangy smell. It is a ground pod, so tiny fibres are normal. Sieve it through a fine cloth if you want an easier rinse. Give your hair a few washes to get used to it. If you have been using products with silicone, the first wash or two can feel waxy.',
  uses = 'Simple wash: Mix three tablespoons with warm water to a thin paste. Massage it into wet hair and rinse well.
For dry hair: Mix it with curd instead of water, and leave it on for five minutes.
Wash-day mix: Use equal parts shikakai, reetha and amla, soaked overnight and strained.
Detangling rinse: Steep one tablespoon in three cups of hot water. Cool it, strain it and pour it over washed hair.',
  faq = 'Does shikakai remove hair oil?|It removes light oil well. After heavy oiling, add some reetha or wash twice.
Can I use it on a dry scalp?|Many people can, because it is mild. Mix it with curd, and stop if your scalp itches.
Should I choose reetha or shikakai?|Choose reetha for oily hair and more lather. Choose shikakai for dry or long hair that tangles. Many people mix both.
Does it change hair colour?|Not on most hair. It can slightly dull light or coloured hair, so test a strand first.',
  care = 'For outside use only. Keep it out of your eyes, and rinse with plain water if any gets in. Keep the pouch away from children.' WHERE slug = 'shikakai';

UPDATE products SET seo_title = 'Rose Petal Powder for Face Packs and Sweets', seo_text = 'Soft pink damask rose petal powder in 100, 250 and 500 g packs. Use it in simple face packs, lassi, kheer and sweets. No added perfume.', taste = 'Floral, a little sweet and faintly bitter', looks = 'Dusty pink',
  story = 'Damask roses are the ones grown for gulab jal, gulkand and attar. They are smaller and looser than the roses a florist sells, and they smell far stronger. The petals are picked early in the morning, before the heat takes the scent away, then dried gently and ground.

The smell of the powder is soft. If a rose powder hits you like perfume, something has probably been added. The colour is a dusty pink that turns beige in light, so keep the pouch closed and in the dark. In food, a little goes a long way. Too much tastes like soap, so start with a pinch and taste as you go.',
  uses = 'Face pack: Mix one tablespoon with curd or milk. Leave it on for ten minutes and rinse.
Lassi and milk: Soak a teaspoon in cold milk for two minutes before you blend it with curd and sugar.
Sweets: Dust a pinch over kheer, barfi or shrikhand just before serving.
Bath: Tie two tablespoons in a muslin cloth and leave it in a bucket of warm water for ten minutes.',
  faq = 'Can I eat rose petal powder?|Yes, in small amounts in food and drinks. It is ground from petals only.
Which skin type is it good for?|It is mild, so most people can use it. Mix it with milk for dry skin, or with curd or rose water for oily skin. Test it first.
Why does the smell fade?|Rose scent is made of light oils that escape into the air. Close the pouch quickly and use it within a few months of opening.
Is it the same as gulkand?|No. Gulkand is rose petals preserved in sugar. This is plain dried petal.',
  care = 'The smell fades with air, so close the pouch tightly. Test a little on your inner arm before you use it as a face pack.' WHERE slug = 'rose';

UPDATE products SET seo_title = 'Tulsi Powder (Holy Basil) for Tea and Kadha', seo_text = 'Dried tulsi leaf powder in 100, 250 and 500 g packs. Make tulsi tea and ginger kadha at home, with simple steps and clear safety notes.', taste = 'Peppery and clove-like, a little sweet', looks = 'Olive green',
  story = 'In many Indian homes the tulsi plant has its own place in the courtyard, and someone waters it every morning. A few leaves go into the tea when the weather turns. It belongs to the same family as sweet basil, but the taste is different. Tulsi is warmer and spicier, and much closer to clove.

Powder is handy when you do not have a plant, or when winter has stripped it bare. It makes a stronger, cloudier tea than whole leaves. Let it steep under a lid, because much of the smell leaves with the steam. Then strain it through a fine sieve or cloth, or let the leaf settle and leave the last sip in the cup.',
  uses = 'Tulsi tea: Steep half a teaspoon in a cup of hot water for five minutes, covered. Strain and add honey.
Kadha: Boil ginger and peppercorns first, take the pan off the flame, then stir in the tulsi.
Masala chai: Add a pinch along with the ginger.
Soup: A quarter teaspoon in tomato soup adds a warm, peppery note.',
  faq = 'Is tulsi the same as basil?|They are cousins. Sweet basil goes into Italian food. Tulsi, or holy basil, is spicier and is used in tea and kadha.
Can I drink tulsi tea every day?|One cup a day is common. Take a break every few weeks, and ask a doctor first if you take regular medicine.
Who should avoid tulsi?|Avoid it if you are pregnant or trying for a baby. Stop two weeks before surgery. Ask a doctor first if you take blood thinners, diabetes medicine or thyroid medicine.
Can I give it to children?|Ask your child’s doctor first. Never give honey to a baby under one year.',
  care = 'Avoid it if you are pregnant or trying for a baby. Stop two weeks before surgery. Ask a doctor first if you take blood thinners, diabetes medicine or thyroid medicine.' WHERE slug = 'tulsi';

UPDATE products SET seo_title = 'Safed Musli Powder: What It Is and How to Use It', seo_text = 'Pale, mild safed musli root powder in 100, 250 and 500 g packs. Learn how it is taken with milk, what it tastes like and why it costs more.', taste = 'Mild, slightly sweet and creamy', looks = 'Cream white',
  story = 'Safed musli is a small plant with grass-like leaves that comes up with the monsoon in central India. The part used is a bunch of thin white roots, each about as long as a finger. They are dug up, washed, peeled by hand and dried until they turn brittle. All that peeling, and the small harvest from each plant, is why it costs more than the other herbs here.

The powder is cream white and almost tasteless, with a faint sweetness. It thickens slightly in hot milk, which makes a pleasant, creamy cup. If the powder is grey or has dark specks, the skin was probably not removed fully. In Ayurveda it is grouped with the nourishing roots and is usually taken in the cold months.',
  uses = 'Warm milk: Stir half a teaspoon into a cup of warm milk and let it sit for two minutes to thicken.
With dates: Blend half a teaspoon with milk, two dates and a few almonds.
Kheer: Add half a teaspoon to a pan of kheer for a slightly thicker texture.
Laddoo: Mix one teaspoon into a batch of ten dry-fruit laddoos.',
  faq = 'Why is safed musli expensive?|Each plant gives a small bunch of thin roots, and every root is peeled by hand. Most of the weight is lost in drying.
Does it have a strong taste?|No. It is mild and a little creamy, so it is easy to add to milk or sweets.
How is it different from ashwagandha?|They are different plants. Ashwagandha is bitter and strong. Safed musli is mild and creamy.
Who should avoid it?|Do not use it if you are pregnant or breastfeeding. Ask a doctor first if you take regular medicine or have an ongoing condition.',
  care = 'Do not use it if you are pregnant or breastfeeding. Ask a doctor first if you take regular medicine or have an ongoing condition.' WHERE slug = 'safed-musli';

UPDATE products SET seo_title = 'Shatavari Powder: Uses, Taste, Price and Safety', seo_text = 'Pale, mild shatavari root powder in 100, 250 and 500 g packs. See how to make it with warm milk, what it tastes like and who should avoid it.', taste = 'Mild, a little sweet, with a faint bitterness', looks = 'Pale cream to beige',
  story = 'Shatavari grows as a thorny climber in forests and gardens across India. Above the ground it looks like a soft green fern. Below, one plant carries a big bunch of long, juicy white roots. The name is often translated as the one with a hundred roots. It has a long place in Ayurveda, where it is usually taken with milk.

The root has a tough string running through the middle, which has to be pulled out or sieved away. Good powder is pale and even, with no long fibres. It thickens milk slightly. If it smells musty or looks grey, it was not dried fast enough.',
  uses = 'Warm milk: Simmer half a teaspoon in a cup of milk for three minutes with a little cardamom.
With dates: Blend half a teaspoon with two soft dates and a cup of milk.
Ghee and jaggery: Mix half a teaspoon with a little ghee and jaggery, and follow it with warm milk.
Kheer: Stir half a teaspoon into a pan of rice kheer for the last five minutes.',
  faq = 'What does shatavari taste like?|Mild and slightly sweet, with a little bitterness at the end. Milk, dates or cardamom hide it easily.
Is shatavari only for women?|No. It is best known as a herb for women, but Ayurveda uses it for everyone. It is a food supplement, not a treatment.
Can I take it if I am pregnant or breastfeeding?|Ask your doctor first. It is a traditional choice, but there is not enough good research to call it safe for every mother.
Who should avoid shatavari?|Anyone allergic to asparagus. Ask a doctor first if you have a hormone-sensitive condition or kidney trouble, or take water tablets or lithium.'
  WHERE slug = 'shatavari';

UPDATE products SET seo_title = 'Mulethi Powder (Liquorice): Uses, Price and Safety', seo_text = 'Naturally sweet mulethi root powder in 100, 250 and 500 g packs. Learn how to use it in chai and face packs, and who should not take it.', taste = 'Very sweet, woody, a little like aniseed', looks = 'Straw yellow',
  story = 'Mulethi, also called jeshthamadh or yashtimadhu, is the root of a small plant with purple flowers. The dried sticks are brown outside and yellow inside. Bite one and the taste is sweet at once, then woody, and it stays on the tongue for a long time. Singers and teachers in many homes keep a piece for a dry throat.

The sweetness comes from a natural substance that is many times sweeter than sugar. In large amounts, or taken every day for weeks, the same substance can raise blood pressure and lower potassium. So mulethi is a herb to enjoy in pinches, now and then. Good powder is straw yellow and a little fluffy.',
  uses = 'Chai: Add a quarter teaspoon to two cups, and use less sugar than usual.
Kadha: Stir a pinch into ginger and tulsi kadha in place of honey.
Face pack: Mix one teaspoon with rose water or milk. Leave it on for ten minutes and rinse.
Warm water: Stir a pinch into a cup of warm water when your throat feels dry.',
  faq = 'How much mulethi is safe?|Keep to a quarter teaspoon a day, and not for more than a couple of weeks at a time. More is not better with this one.
Who should not take mulethi?|Do not take it if you are pregnant, have high blood pressure, low potassium, or heart, kidney or liver disease. Ask a doctor first if you take any regular medicine.
Is it the same as liquorice sweets?|The sweets are made from an extract of this root, or only from flavouring. This is the plain ground root.
Will mulethi make my skin fairer?|No. We do not sell it for changing skin colour. It is used in face packs because it is gentle and smells pleasant.'
  WHERE slug = 'mulethi';

UPDATE products SET seo_title = 'Cinnamon Powder (Dalchini): Uses, Price and Tips', seo_text = 'Warm, sweet dalchini powder in 100, 250 and 500 g packs. See how much to use in chai, milk, kheer and baking, and how much is too much.', taste = 'Warm, sweet and woody, with a little heat', looks = 'Reddish brown',
  story = 'Dalchini goes into garam masala, biryani and chai in almost every Indian kitchen. It is the dried inner bark of a tree. The outer bark is scraped off, and the thin inner layer rolls up into quills as it dries. There are two main kinds. Cassia is thick, strong and the one most Indian shops sell. Ceylon cinnamon is thinner, paler and softer in taste.

This is cassia. It contains a natural substance called coumarin, which can trouble the liver in large daily amounts. Normal cooking amounts are fine for most people. Ground cinnamon loses its smell much faster than whole sticks, so buy a pack you will finish in a few months.',
  uses = 'Chai and coffee: Add a pinch while the water boils, or dust it on top.
Warm milk: Stir in a pinch with turmeric, or with a mashed date.
Fruit: Sprinkle it on sliced apple, banana or baked sweet potato.
Kheer and baking: A quarter teaspoon is enough for a pan of kheer or a small cake.',
  faq = 'How much cinnamon can I have in a day?|Keep to about half a teaspoon a day of cassia, and less for children. Large amounts every day are not a good idea.
Is this Ceylon or cassia cinnamon?|Cassia. It is stronger and redder, and it is the kind most Indian recipes expect.
Can cinnamon control blood sugar?|Studies have mixed results, and it does not replace medicine. If you take diabetes medicine, ask a doctor before using more than a pinch.
Why does it not dissolve?|It is ground bark, so it floats or sinks. Mix it with sugar or a little honey first, and it will blend in better.'
  WHERE slug = 'cinnamon';

UPDATE products SET seo_title = 'Beetroot Powder (Chukandar): Uses and Recipes', seo_text = 'Deep red beetroot powder in 100, 250 and 500 g packs. Make pink rotis, raita and smoothies with no food colouring, and learn to keep the colour bright.', taste = 'Sweet and earthy', looks = 'Deep magenta red',
  story = 'Everyone knows what a beetroot does to a chopping board. The powder keeps that colour and leaves out the mess. The roots are washed, sliced thin and dried at a low heat until they snap. It takes many kilos of fresh beetroot to make one kilo of powder, because most of the root is water.

Heat and time fade the colour, so add it late and cook it on a medium flame. A little lemon or curd helps it stay bright. The powder is naturally sweet, so it pulls water from the air and can set into lumps. Keep the pouch tightly closed and always use a dry spoon.',
  uses = 'Pink rotis: Knead one and a half tablespoons into two cups of flour.
Raita and dips: Whisk half a teaspoon into a bowl of curd with roasted cumin.
Smoothies: Blend one teaspoon with banana, curd and a few berries.
Sweets and icing: Use a pinch at a time for a natural pink.',
  faq = 'Will it stain my teeth or hands?|Hardly. A little colour may stay on your hands, and it washes off with soap.
Why is my urine pink?|Beetroot does that to some people. It is harmless and passes in a day.
Is beetroot powder the same as fresh beetroot?|It keeps the colour and most of the taste. It has less water and no crunch, and some vitamins are lost in drying.
Who should be careful with it?|People who get kidney stones, because beetroot is high in oxalate. Ask a doctor first if you take blood pressure or diabetes medicine.'
  WHERE slug = 'beetroot';

UPDATE products SET seo_title = 'Methi Powder (Fenugreek): Uses for Food and Hair', seo_text = 'Lightly roasted methi dana powder in 100, 250 and 500 g packs. Use it in thepla, dal and sambar, or mix a simple methi hair pack with curd.', taste = 'Nutty, bitter and a little like maple syrup', looks = 'Golden mustard',
  story = 'Methi gives Indian cooking two things: the green leaves that go into paratha, and the hard golden seeds that go into tempering, pickle and sambar powder. This is the seed. Raw, it is very bitter. A light roast turns the bitterness down and brings out a warm, nutty smell.

The seed is full of soluble fibre, so the powder swells and turns slippery when it meets water or curd. That is why it thickens gravies, keeps thepla soft, and makes a smooth hair pack. Measure it. Half a teaspoon makes a dal taste deeper. Two teaspoons make it hard to eat.',
  uses = 'Thepla and paratha: Knead one teaspoon into two cups of flour.
Dal and sambar: Stir in a quarter teaspoon near the end of cooking.
Hair pack: Soak two tablespoons in half a cup of curd for an hour. Leave it on for 20 minutes and rinse well.
Pickle: Add it to mango or lemon pickle masala with mustard and chilli.',
  faq = 'Why does my dish taste bitter?|There is too much methi, or it burnt. Use half a teaspoon or less, and never let it turn dark brown in the oil.
Does methi powder wash out of hair?|Yes, but it is sticky. Rinse with plenty of water before it dries, and comb after your hair is dry.
Why do I smell of maple syrup?|Methi can do that when you eat a lot of it. It is harmless and stops when you eat less.
Who should be careful with methi?|Keep to normal food amounts if you are pregnant. Ask a doctor first if you take diabetes medicine or blood thinners, or are allergic to peanuts or chickpeas.'
  WHERE slug = 'methi';

UPDATE products SET seo_title = 'Bhringraj Powder for Hair Oil and Hair Packs', seo_text = 'Shade-dried bhringraj leaf powder in 100, 250 and 500 g packs. Make a simple hair oil with coconut oil, or a hair pack with curd, step by step.', taste = 'Strong, green smell. Not for eating', looks = 'Dull olive green',
  story = 'Ask an older relative about hair and bhringraj will come up quickly. Its other name, kesharaj, means king of hair. It grows like a weed on the edges of rice fields and ponds, and it flowers almost all year. The juice of the fresh plant turns nearly black in the air, and that is where its old link with dark hair comes from.

The powder is olive green to brownish green, and it smells like wet leaves. It is not a dye and it will not turn grey hair black. What it gives you is a rich, herbal oil for a slow head massage. That is a good habit for dry hair and a tired head, whatever else you believe about it.',
  uses = 'Hair oil: Warm three tablespoons in a cup of coconut oil for five minutes. Cool it and strain it.
Hair pack: Mix two tablespoons with curd. Leave it on for 20 minutes and rinse.
With amla: Use equal parts bhringraj and amla in the oil.
Before washing: Massage in the oil an hour before a reetha and shikakai wash.',
  faq = 'Does bhringraj make hair grow faster?|There is no strong proof in people yet. Most of the studies are small or done on animals. We sell it for oiling and packs, not as a cure for hair loss.
Will it turn grey hair black?|No. It can make oil look dark green, but it is not a hair dye.
How often should I use the oil?|Once or twice a week is plenty. Wash it out after an hour or two.
Can I eat or drink it?|This pack is for hair only.'
  WHERE slug = 'bhringraj';

UPDATE products SET seo_title = 'Indigo Powder for Hair: How to Use It After Henna', seo_text = 'Pure indigo leaf powder in 100, 250 and 500 g packs. Learn the two-step henna and indigo method for brown or black hair, with safety checks.', taste = 'Smells like fresh peas. Not for eating', looks = 'Muted blue-green',
  story = 'Indigo is one of the oldest dyes in the world, and India gave it its name. The small green leaves hold no blue that you can see. Wet the powder and the colour wakes up: in about ten minutes a blue film forms on the surface. Left longer, it fades again, so indigo paste must be used fresh.

On its own, indigo can leave pale hair looking blue or green. Put henna on first and the two colours add up to brown or black. Real indigo powder is green. If a powder sold as black henna is black and works in minutes, leave it alone. It often contains PPD, a chemical dye that can cause severe burns and allergies.',
  uses = 'For black: Use henna first. Rinse, then apply indigo the same day or the next, for one to two hours.
For brown: Mix one part henna paste with one part fresh indigo paste. Leave it on for an hour.
Roots only: Apply henna and then indigo to the roots every four to six weeks.
Cloth: Crafters use indigo to dye cotton. That needs a different recipe with a fermented bath.',
  faq = 'Why is my indigo powder green?|Because it is real. The blue only appears after you add water.
Can I use indigo without henna?|Only on dark hair. On grey, blonde or bleached hair it can turn blue or green.
How long does the colour last?|About three to six weeks, and it fades slowly. Do not wash with shampoo for two days after you apply it.
Is it safe for everyone?|No plant dye is. Test it on your inner arm two days before. Do not use it on broken skin, eyebrows or eyelashes.'
  WHERE slug = 'indigo';

UPDATE products SET seo_title = 'Henna Powder (Mehndi) for Hair: How to Use It', seo_text = 'Fine, pure mehndi leaf powder in 100, 250 and 500 g packs. See how to mix henna for hair, how long to leave it on and which safety checks to do.', taste = 'Smells like hay. Not for eating', looks = 'Khaki green',
  story = 'Mehndi is for weddings, Eid, Karva Chauth and Sunday afternoons on the terrace. The colour comes from the leaf of a thorny shrub that grows best in hot, dry places such as Sojat in Rajasthan. The fresh leaf shows no red at all. The dye is released only when the powder is wet and slightly warm, and has time to rest.

Henna coats the hair instead of lightening it. Grey strands turn copper, and dark hair gets a red glow in the sun. Real henna is never black and never works in five minutes. Products sold as black henna often contain PPD, which can cause burns and lifelong allergies. Ours holds one thing: leaf.',
  uses = 'Hair colour: Mix it with warm tea, rest it for two hours and leave it on for one to two hours.
For brown: Follow it with indigo, or mix the two pastes.
Conditioning: Leave a henna and curd paste on for only 20 minutes for shine with a light tint.
Hand designs: Sieve it twice, and rest the paste with a little sugar and lemon.',
  faq = 'What colour will I get?|Grey hair turns orange-copper, then deepens over two days. Brown and black hair gets a red glow. Henna cannot make hair lighter.
Can I use henna over chemical colour?|Test a hidden strand first. This pack is plain leaf, but many boxed hennas have metal salts that react badly with bleach.
Who must not use henna?|Anyone with G6PD deficiency, because it can damage their red blood cells. Do not use it on babies. Ask a doctor before using it on a child or during pregnancy.
How do I remove it?|You cannot wash it out. It fades a little over weeks and grows out, so test a strand first.'
  WHERE slug = 'henna';

UPDATE products SET seo_title = 'Brahmi Powder for Hair Oil and Hair Packs', seo_text = 'Soft green brahmi leaf powder in 100, 250 and 500 g packs. Learn how to make brahmi hair oil at home, mix it with amla and store it well.', taste = 'Bitter, with a fresh green smell. Not for eating', looks = 'Soft green',
  story = 'Brahmi likes its feet wet. It creeps along the edges of ponds and ditches, with small thick leaves and tiny white flowers. In many parts of India, brahmi oil is what a grandmother reaches for in summer, when your head feels hot and heavy. Half of the benefit is surely the massage itself.

Two plants share this name. In the north, brahmi usually means Bacopa monnieri, the one in this pouch. In the south and in some shops it can mean gotu kola, which has round leaves. A label with the Latin name clears that up. The powder is light and soft green, and it dulls in sunlight.',
  uses = 'Hair oil: Warm two tablespoons in a cup of coconut or sesame oil for five minutes. Cool and strain.
With bhringraj: Use one part brahmi and two parts bhringraj for a richer oil.
Hair pack: Mix two tablespoons with curd and a teaspoon of amla. Rinse after 20 minutes.
Evening massage: Warm a spoon of the oil in your palms and massage your scalp for ten minutes.',
  faq = 'Is brahmi the same as gotu kola?|No. This is Bacopa monnieri. Gotu kola is Centella asiatica, which is also sold as brahmi in some places.
Can I take brahmi for memory?|We sell this pack for hair only. Some people do take brahmi as a supplement, but it can upset the stomach and affect other medicines, so talk to a doctor about that.
Does the oil smell strong?|It smells green and herbal. Coconut oil softens it, and most of it goes when you wash your hair.
How long does the oil keep?|About two months in a dry glass bottle, if no water gets in.'
  WHERE slug = 'brahmi';

UPDATE products SET seo_title = 'Manjistha Powder for Face Packs: How to Use It', seo_text = 'Brick-red manjistha root powder in 100, 250 and 500 g packs. Mix a simple face pack with curd or rose water, and learn how to avoid a red tint.', taste = 'Earthy, slightly sweet smell. Not for eating', looks = 'Brick red',
  story = 'Long before factory dyes, manjistha gave Indian cottons their reds and pinks. It climbs over hedges in the hills, with rough, heart-shaped leaves. The part that matters is underground: long thin roots that are red all the way through. In Ayurveda it is one of the best-known herbs for the skin.

Because it is a dye plant, it can leave a light pink tint on very fair skin and a stronger one on towels. It washes off in a day. A little is enough, and it works best mixed into something soft, such as curd, clay or gram flour. Good powder is a dull brick red. A bright, almost pink powder may have added colour.',
  uses = 'Curd pack: Mix one teaspoon with two tablespoons of curd. Leave it on for ten minutes and rinse.
With clay: Add half a teaspoon to a multani mitti pack for a soft, warm colour.
Ubtan: Add half a teaspoon to gram flour, rose powder and milk.
Natural colour: Soap makers use a pinch for a soft pink.',
  faq = 'Will it stain my face?|It can leave a light tint for a few hours on fair skin. Use one teaspoon or less, and wipe your face with a little milk before you rinse.
Will it make my skin fairer?|No. We do not sell anything for that. It is a simple, pleasant face pack.
Can I drink it?|This pack is for skin only. Do not swallow it, and do not use it if you are pregnant.
How often can I use it?|Once a week is enough. Stop if your skin burns, itches or turns red.'
  WHERE slug = 'manjistha';

UPDATE products SET seo_title = 'Multani Mitti Powder for Face Packs and Hair', seo_text = 'Finely sieved multani mitti clay in 100, 250 and 500 g packs. Easy face packs for oily and dry skin, how long to leave it on and what to avoid.', taste = 'Smells like the first rain. Not for eating', looks = 'Sandy tan',
  story = 'The name means clay from Multan, a city that traders passed through with it for centuries. In English it is called fuller’s earth, because fullers used it to pull the grease out of raw wool. It does the same quiet job on skin. It soaks up oil and sweat, and rinses away with them.

The same strength is its weakness. Left until it cracks, it pulls too much water out of your skin and leaves it tight and flaky. Ten minutes is plenty. Our clay is sieved three times, because sand in a face pack scratches. Mix it in a glass or ceramic bowl, and add the liquid slowly to avoid lumps.',
  uses = 'Oily skin: Mix two tablespoons with rose water. Rinse after ten minutes.
Dry skin: Use milk in place of rose water, and add a teaspoon of honey.
With orange peel: Add one teaspoon of orange peel powder for a fresh smell.
Oily scalp: Mix four tablespoons with curd. Apply to the scalp for ten minutes and rinse very well.',
  faq = 'Is multani mitti a herb?|No. It is a clay, and the only thing in this shop that is not from a plant. So many people look for it that we made room.
How often can I use it?|Once a week for oily skin, and every two weeks for normal skin. Skip it if your skin is very dry or broken.
Should I wait until it cracks?|No. Rinse it while it is still slightly damp. Cracks mean it has started to dry out your skin.
Can I eat it?|No. Clay can hold heavy metals and block the stomach. If you crave clay or chalk, see a doctor, because it can be a sign of low iron.'
  WHERE slug = 'multani-mitti';

UPDATE products SET seo_title = 'Orange Peel Powder for Face Packs and Scrubs', seo_text = 'Sun-bright orange peel powder in 100, 250 and 500 g packs. Mix easy face packs with curd or multani mitti, and learn why evening is the best time.', taste = 'Strong orange smell, bitter. Not for eating', looks = 'Bright orange',
  story = 'Winter in an Indian home means santras on the terrace and a pile of peels drying in the sun. Most of us were told to keep them for face packs. Making the powder is simple, but it takes days of dry weather and a strong grinder. This pouch saves you the wait.

The peel holds the oils that give an orange its smell. They also make it stronger than most face-pack powders. Too much can sting, and citrus oils can make skin react to sunlight. So use a teaspoon, not a tablespoon, and keep it for the evening. The colour should be a warm orange. A brown powder has been dried too hot.',
  uses = 'Curd pack: Mix one teaspoon with two tablespoons of curd. Rinse after ten minutes.
Clay pack: Add one teaspoon to two tablespoons of multani mitti and some rose water.
Ubtan: Stir one teaspoon into gram flour and milk, and rub it off gently.
Bath: Tie two tablespoons in a muslin cloth and hang it under the tap.',
  faq = 'Can I use it every day?|No. Once a week is enough, because it is a little acidic and grainy.
Why should I use it in the evening?|Citrus oils can make skin more sensitive to sunlight. Rinse it off well, and use sunscreen the next day.
Will it sting?|It can on dry, shaved or broken skin. Use less, mix it with more curd, and rinse it off if it burns.
Can I bake with it?|This pack is ground for the skin, not for food. For baking, grate the peel of a fresh, washed orange.'
  WHERE slug = 'orange-peel';

-- End of longer text

INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT id, 100, CASE slug WHEN 'moringa' THEN 210 WHEN 'hibiscus' THEN 180 WHEN 'amla' THEN 199 WHEN 'ashwagandha' THEN 220 WHEN 'triphala' THEN 140 WHEN 'reetha' THEN 130 WHEN 'turmeric' THEN 120 WHEN 'neem' THEN 150 WHEN 'shikakai' THEN 145 WHEN 'rose' THEN 240 WHEN 'tulsi' THEN 165 WHEN 'shatavari' THEN 260 WHEN 'mulethi' THEN 190 WHEN 'cinnamon' THEN 230 WHEN 'beetroot' THEN 240 WHEN 'methi' THEN 95 WHEN 'bhringraj' THEN 160 WHEN 'indigo' THEN 170 WHEN 'henna' THEN 140 WHEN 'brahmi' THEN 190 WHEN 'manjistha' THEN 250 WHEN 'multani-mitti' THEN 90 WHEN 'orange-peel' THEN 150 ELSE 499 END, 40 FROM products;
INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT product_id, 250, ROUND(price * 2.2 / 5) * 5 - 1, 25 FROM product_sizes WHERE grams = 100;
INSERT INTO product_sizes (product_id, grams, price, stock)
SELECT product_id, 500, ROUND(price * 4 / 10) * 10 - 1, 12 FROM product_sizes WHERE grams = 100;
UPDATE product_sizes SET stock = 4 WHERE grams = 500 AND product_id = (SELECT id FROM products WHERE slug = 'hibiscus');
UPDATE product_sizes SET stock = 0 WHERE grams = 500 AND product_id = (SELECT id FROM products WHERE slug = 'rose');

INSERT INTO coupons (code, kind, amount, min_total) VALUES ('HERBS10', 'percent', 10, 300), ('WASHDAY', 'flat', 50, 400);
