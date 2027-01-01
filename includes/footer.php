</main>
<footer class="foot">
  <div class="foot-cols">
    <div>
      <p class="foot-logo">Clean Herbs</p>
      <p>Single-herb powders for hair, skin and everyday cooking.</p>
    </div>
    <nav aria-label="Shop"><h2>Shop</h2><a href="shop.php">All herbs</a><?php foreach (NEEDS as $key => $label): ?><a href="shop.php?need=<?= $key ?>"><?= $label ?></a><?php endforeach ?><a href="finder.php">Herb finder</a><a href="recipes.php">Recipes</a></nav>
    <nav aria-label="Help"><h2>Help</h2><a href="track.php">Track an order</a><a href="contact.php">Contact</a><a href="about.php">About</a></nav>
    <nav aria-label="Account"><h2>You</h2><a href="<?= user() ? 'account.php' : 'login.php' ?>"><?= user() ? 'Your account' : 'Log in' ?></a><a href="wishlist.php">Wishlist</a><?php if (user() && user()['is_admin']): ?><a href="admin/index.php">Admin</a><?php endif ?></nav>
  </div>
  <p class="foot-note">This is a demo shop made for a portfolio. Orders, payments and deliveries are not real. Product pictures were made with AI. The text describes traditional use and is not medical advice.</p>
</footer>
</body>
</html>
