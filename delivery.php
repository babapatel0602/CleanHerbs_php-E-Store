<?php
require __DIR__ . '/includes/functions.php';
$title = 'Delivery and returns';
$seo_title = 'Delivery, Cancellation and Returns';
$about = 'Delivery charges, order steps, cancellation and returns at Clean Herbs, explained in plain words. Clean Herbs is a demo shop, so nothing is delivered.';
require __DIR__ . '/includes/header.php';
?>
<section class="plain prose"><h1>Delivery and returns</h1>
  <p><b>Clean Herbs is a demo shop.</b> No parcel is sent and no money is taken. This page shows how the rules would work in a real one.</p>
  <h2>Delivery charges</h2><p>Delivery is free when your cart is <?= money($config['free_delivery_from']) ?> or more after any discount. Below that it is <?= money($config['delivery_fee']) ?>. The cart shows how much more you need for free delivery.</p>
  <h2>When it arrives</h2><p>Type your PIN code on any herb’s page to see the days. Orders before <?= date('g a', mktime((int) $config['pack_until'], 0)) ?> are packed the same day. We do not pack or deliver on Sundays, 26 January, 15 August and 2 October.</p><ul><li><b>Near our shop in <?= e($config['shop_state']) ?>:</b> 1 to 2 working days.</li><li><b>The rest of <?= e($config['shop_state']) ?>:</b> 2 to 3 working days.</li><li><b>Nearby states:</b> 3 to 4 working days.</li><li><b>Most other states:</b> 4 to 6 working days.</li><li><b>The North East, Sikkim, Jammu and Kashmir, Ladakh and the islands:</b> 6 to 9 working days.</li></ul>
  <h2>Order steps</h2><ul><li><b>Placed:</b> we have your order and have set the packs aside for you.</li><li><b>Packed:</b> your parcel is closed and labelled.</li><li><b>Shipped:</b> the courier has it.</li><li><b>Delivered:</b> it has reached you. You can now write a review, or ask for a return.</li></ul><p>You can follow each step on the <a href="track.php">order tracking page</a> with your order number and email.</p>
  <h2>Cancelling</h2><p>You can cancel an order yourself until it is packed. Open the order and choose “Cancel this order”. The packs go back on sale at once.</p>
  <h2>Returns</h2><p>Herb powders are food and skin care, so opened pouches cannot be returned. If a pouch arrives torn, is missing, or has the wrong herb in it, open your order within <?= (int) $config['return_days'] ?> days of delivery and choose “Return something”. Pick the packs and tell us what went wrong.</p><p>You see the answer on the same page. You get back what you paid for those packs, after any discount. If the whole order comes back, you also get the delivery charge.</p>
  <h2>Payment</h2><p>Choose cash on delivery, or the online payment demo. The shop never asks for a card number, UPI PIN or one-time password. Do not share those with anyone who says they are from a shop.</p></section>
<?php require __DIR__ . '/includes/footer.php' ?>
