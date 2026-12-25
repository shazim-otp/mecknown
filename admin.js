const database = window.meckDatabase;
const adminStatus = document.getElementById('admin-status');
const login = document.getElementById('admin-login');
const logout = document.getElementById('admin-logout');
const content = document.getElementById('admin-content');
const productForm = content.querySelector('[data-table="products"]');
const productHeading = document.getElementById('product-form-heading');
const productSave = document.getElementById('product-save');
const productCancel = document.getElementById('product-cancel');
const productStatus = document.getElementById('product-status');
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
let editingProduct = null;

async function updateAdmin() {
  const { data, error } = await database.auth.getUser();
  const user = data?.user;
  const allowed = user?.app_metadata?.mecknown_admin === true;
  login.hidden = Boolean(user);
  logout.hidden = !user;
  content.hidden = !allowed;
  adminStatus.textContent = user && !allowed ? 'This account has no Mecknown admin access.' : '';
  if (error && error.name !== 'AuthSessionMissingError') {
    adminStatus.textContent = 'Could not verify access. Check the Supabase connection and try again.';
    return;
  }
  if (!allowed) return;
  const results = await Promise.allSettled(['products', 'projects'].map(loadList));
  if (results.some(result => result.status === 'rejected')) {
    adminStatus.textContent = 'Some records could not load. Check your Supabase permissions and try again.';
  }
}

function setProductForm(product) {
  editingProduct = product;
  productForm.reset();
  productHeading.textContent = product ? 'Edit product' : 'Add a product';
  productSave.textContent = product ? 'Save changes' : 'Add product';
  productCancel.hidden = !product;
  if (!product) return;
  for (const name of ['name', 'price', 'img', 'description']) {
    productForm.elements.namedItem(name).value = product[name] ?? '';
  }
  productStatus.textContent = '';
  productForm.elements.namedItem('name').focus();
}

async function loadList(table) {
  const products = table === 'products';
  const columns = products ? 'id,name,price,img,description' : 'name';
  const { data, error } = await database.from(table).select(columns).order('name').limit(100);
  if (error) throw error;
  const list = document.getElementById(table + '-list');
  list.replaceChildren(...data.map(item => {
    const row = document.createElement('li');
    if (!products) {
      row.textContent = item.name;
      return row;
    }
    row.className = 'admin-product';
    const details = document.createElement('span');
    details.textContent = item.name;
    const price = document.createElement('small');
    price.textContent = Number.isFinite(Number(item.price)) && item.price != null
      ? priceFormat.format(Number(item.price)) : 'Price not set';
    details.append(price);
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'secondary-btn';
    edit.textContent = 'Edit';
    edit.setAttribute('aria-label', 'Edit ' + item.name);
    edit.addEventListener('click', () => setProductForm(item));
    row.append(details, edit);
    return row;
  }));
}

function isProductImage(image) {
  if (!image) return true;
  if (/^\/assets\/[a-z0-9._/-]+$/i.test(image) && !image.split('/').includes('..')) return true;
  if (!URL.canParse(image)) return false;
  const url = new URL(image);
  return url.protocol === 'https:' && !url.username && !url.password;
}

productCancel.addEventListener('click', () => {
  setProductForm(null);
  productStatus.textContent = '';
  productForm.elements.namedItem('name').focus();
});

if (!database) {
  adminStatus.textContent = 'The admin service is unavailable.';
} else {
  updateAdmin().catch(() => { adminStatus.textContent = 'Could not check admin access.'; });
  login.addEventListener('submit', async event => {
    event.preventDefault();
    event.submitter.disabled = true;
    try {
      const values = new FormData(login);
      const { error } = await database.auth.signInWithPassword({
        email: values.get('email').trim(), password: values.get('password')
      });
      if (error) throw error;
      login.reset();
      await updateAdmin();
    } catch {
      adminStatus.textContent = 'Sign-in failed. Check your credentials and try again.';
    } finally {
      event.submitter.disabled = false;
    }
  });
  logout.addEventListener('click', async () => {
    try {
      const { error } = await database.auth.signOut();
      if (error) throw error;
      setProductForm(null);
      productStatus.textContent = '';
      await updateAdmin();
    } catch {
      adminStatus.textContent = 'Sign-out failed. Try again.';
    }
  });

  for (const form of content.querySelectorAll('form')) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = event.submitter;
      const table = form.dataset.table;
      const product = table === 'products';
      const original = product ? editingProduct : null;
      const status = product ? productStatus : adminStatus;
      const values = Object.fromEntries(new FormData(form));
      values.name = values.name.trim();
      values.img = values.img.trim();
      if (!values.name || (product ? !isProductImage(values.img) : values.img && !values.img.startsWith('https://'))) {
        status.textContent = product ? 'Enter a name and use an HTTPS image URL or a path under /assets/.' :
          'Enter a name and use an HTTPS image URL if you supply one.';
        return;
      }
      if (product) {
        values.price = Number(values.price);
        if (!Number.isFinite(values.price) || values.price < 0) {
          status.textContent = 'Enter a valid price in INR.';
          return;
        }
      }

      submit.disabled = true;
      if (product) {
        productCancel.disabled = true;
        document.getElementById('products-list').inert = true;
      }
      try {
        let query = original
          ? database.from(table).update(values).eq('id', original.id)
          : database.from(table).insert(values);
        if (original) {
          for (const column of ['name', 'price', 'img', 'description']) {
            query = original[column] == null ? query.is(column, null) : query.eq(column, original[column]);
          }
          const { data, error } = await query.select('id').maybeSingle();
          if (error) throw error;
          if (!data) {
            status.textContent = 'This product could not be updated. It may have changed since you opened it. Reload the page and try again.';
            return;
          }
        } else {
          const { error } = await query;
          if (error) throw error;
        }
        if (product) setProductForm(null);
        else form.reset();
        const confirmation = original ? 'Product updated.' : 'Record added.';
        status.textContent = confirmation;
        try { await loadList(table); } catch { status.textContent = confirmation + ' Refresh to reload the list.'; }
      } catch {
        status.textContent = 'The record could not be saved. Check your admin permissions and try again.';
      } finally {
        submit.disabled = false;
        if (product) {
          productCancel.disabled = false;
          document.getElementById('products-list').inert = false;
        }
      }
    });
  }
}
