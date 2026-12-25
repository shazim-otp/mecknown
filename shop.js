const productList = document.getElementById('products');
const shopStatus = document.getElementById('shop-status');
const search = document.getElementById('product-search');
search.value = new URLSearchParams(location.search).get('search') ?? '';
const openCart = document.getElementById('open-cart');
const cartDialog = document.getElementById('cart-dialog');
const cartItems = document.getElementById('cart-items');
const orderForm = document.getElementById('order-form');
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
let products = [];
let cart = [];

function validProduct(item) {
  return item && typeof item.name === 'string' && item.name.trim() &&
    item.price !== '' && item.price != null && Number.isFinite(Number(item.price)) &&
    Number(item.price) >= 0;
}

try {
  const saved = JSON.parse(localStorage.getItem('cart'));
  if (Array.isArray(saved)) {
    cart = saved.filter(item => validProduct(item) && Number.isInteger(item.qty) && item.qty > 0)
      .map(item => ({ name: item.name, price: Number(item.price), qty: Math.min(item.qty, 99) }));
  }
} catch {
  // Visitors can still use an in-memory cart when storage is unavailable.
}

function updateCart() {
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch { /* In-memory cart remains available. */ }
  cartItems.replaceChildren();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  openCart.textContent = 'Cart (' + count + ')';
  document.getElementById('cart-total').textContent = count ? 'Estimated subtotal: ' + money.format(total) : 'Your cart is empty.';
  orderForm.hidden = !count;
  for (const item of cart) {
    const row = document.createElement('li');
    const details = document.createElement('span');
    details.textContent = item.name + ' × ' + item.qty + ' · ' + money.format(item.price * item.qty);
    const controls = document.createElement('div');
    controls.className = 'form-actions';
    for (const [label, change] of [['−', -1], ['+', 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'secondary-btn';
      button.textContent = label;
      button.setAttribute('aria-label', (change < 0 ? 'Remove one ' : 'Add one ') + item.name);
      button.disabled = change > 0 && item.qty >= 99;
      button.addEventListener('click', () => {
        const index = cart.indexOf(item);
        item.qty += change;
        if (item.qty <= 0) cart.splice(index, 1);
        updateCart();
        const nextRow = cartItems.children[Math.min(index, cart.length - 1)];
        const nextButton = nextRow?.querySelector(change < 0 ? 'button' : 'button:last-child:not(:disabled)');
        (nextButton ?? nextRow?.querySelector('button') ?? cartDialog.querySelector('button')).focus();
      });
      controls.append(button);
    }
    row.append(details, controls);
    cartItems.append(row);
  }
}

function addProduct(product) {
  const existing = cart.find(item => item.name === product.name);
  if (existing) {
    existing.qty = Math.min(99, existing.qty + 1);
    existing.price = Number(product.price);
  } else {
    cart.push({ name: product.name, price: Number(product.price), qty: 1 });
  }
  updateCart();
  shopStatus.textContent = product.name + ' added to cart.';
}

function renderProducts() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter(product => {
    const description = product.description ?? product.desc ?? '';
    return (product.name + ' ' + description).toLowerCase().includes(query);
  });
  productList.replaceChildren();
  for (const product of matches) {
    const card = document.createElement('article');
    card.className = 'card store-product';
    if (typeof product.img === 'string' && product.img.trim() && URL.canParse(product.img, location.href)) {
      const url = new URL(product.img, location.href);
      if (url.protocol === 'https:' || url.origin === location.origin) {
        const image = document.createElement('img');
        image.src = url.href;
        image.alt = '';
        image.loading = 'lazy';
        image.addEventListener('error', () => image.remove(), { once: true });
        card.append(image);
      }
    }

    const name = document.createElement('h3');
    name.textContent = product.name;
    const price = document.createElement('p');
    price.textContent = money.format(Number(product.price));
    card.append(name, price);
    const description = product.description ?? product.desc;
    if (typeof description === 'string' && description.trim()) {
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const descriptionNode = document.createElement('p');
      summary.textContent = 'Product details';
      descriptionNode.textContent = description;
      details.append(summary, descriptionNode);
      card.append(details);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'primary-btn';
    button.textContent = 'Add to cart';
    button.setAttribute('aria-label', 'Add ' + product.name + ' to cart');
    button.addEventListener('click', () => addProduct(product));
    card.append(button);
    productList.append(card);
  }
  return matches.length;
}

async function loadProducts() {
  try {
    if (!window.meckDatabase) throw new Error('Catalog service unavailable');
    const { data, error } = await window.meckDatabase.from('products').select('*')
      .abortSignal(AbortSignal.timeout(5000));
    if (error) throw error;
    products = data.filter(validProduct);
    shopStatus.textContent = renderProducts() ? '' : 'No products are available.';
  } catch {
    try {
      const response = await fetch('data/products.json');
      if (!response.ok) throw new Error('Catalog backup unavailable');
      products = (await response.json()).filter(validProduct);
      shopStatus.textContent = renderProducts() ? '' : 'No products match your search.';
      document.getElementById('shop-notice').hidden = false;
    } catch {
      shopStatus.textContent = 'The catalog could not load. Refresh to try again or contact us for availability.';
    }
  }
}

search.addEventListener('input', () => {
  if (products.length) shopStatus.textContent = renderProducts() ? '' : 'No products match your search.';
});
openCart.addEventListener('click', () => cartDialog.showModal());
orderForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!cart.length) return;
  const form = new FormData(orderForm);
  const message = [
    'Mecknown order request',
    'Name: ' + form.get('name').trim(),
    'Phone: ' + form.get('phone').trim(),
    'Delivery address: ' + form.get('address').trim(),
    '',
    ...cart.map(item => item.name + ' × ' + item.qty + ' (' + money.format(item.price * item.qty) + ')'),
    '',
    'Please confirm availability, final price and shipping.'
  ].join('\n');
  const destination = new URL('https://wa.me/918129991353');
  destination.searchParams.set('text', message);
  location.assign(destination.href);
});

updateCart();
loadProducts();
