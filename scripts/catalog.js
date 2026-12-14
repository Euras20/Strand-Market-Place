// Catalog: layout, categories, products
async function loadLayout() {
  try {
    const json = await StorefrontAPI.api('/storefront/layout');
    const data = json.data || json;

    const ann = document.getElementById('announcement');
    if (ann && data.header?.announcement) ann.textContent = data.header.announcement;

    const phoneEl = document.getElementById('store-phone');
    if (phoneEl && data.header?.phone) phoneEl.textContent = data.header.phone;// Catalog: layout, categories, products
async function loadLayout() {
  try {
    const json = await StorefrontAPI.api('/storefront/layout');
    const data = json.data || json;

    const ann = document.getElementById('announcement');
    if (ann && data.header?.announcement) ann.textContent = data.header.announcement;

    const phoneEl = document.getElementById('store-phone');
    if (phoneEl && data.header?.phone) phoneEl.textContent = data.header.phone;

    const legal = document.getElementById('footer-legal');
    if (legal && data.footer?.legal_text) legal.textContent = data.footer.legal_text;

    document.querySelectorAll('[data-store-name]').forEach(el => {
      el.textContent = data.store?.name || el.textContent;
    });

    return data;
  } catch (err) {
    console.warn('Layout load failed:', err);
    return null;
  }
}

async function loadCategories(containerId = 'category-grid', options = {}) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  try {
    const json = await StorefrontAPI.api('/storefront/categories');
    let categories = json.data || json || [];
    if (!categories.length) return;
    const limit = options.limit;
    if (limit && limit > 0) categories = categories.slice(0, limit);
    grid.innerHTML = categories.map((cat, i) => renderCategoryCard(cat, options, i)).join('');
  } catch (err) {
    console.warn('Categories load failed:', err);
  }
}

function renderCategoryCard(cat, options = {}, index = 0) {
  const local = `category-${index + 1}.jpg`;
  const img = local;
  const name = cat.name || 'Collection';
  const slug = cat.slug || '';
  const page = options.page || 'category.html';
  const texts = [
    "Groupes électrogènes portables et industriels, générateurs essence et diesel, alimentation électrique de secours.",
    "Débroussailleuses thermiques et électriques, entretien des espaces verts, coupe des herbes hautes et végétations denses.",
    "Motopompes thermiques, pompes électriques et immergées pour l’irrigation, le drainage et le transfert d’eau.",
    "Gyrobroyeurs agricoles, broyeurs à fléaux et équipements pour l’entretien des prairies, des accotements et des terrains enherbés.",
    "Panneaux solaires, batteries de stockage, onduleurs et solutions d’autonomie énergétique.",
    "Conteneurs frigorifiques pour le stockage et la conservation des marchandises à température contrôlée."
  ];
  const desc = texts[index] || cat.description || '';
  const count = cat.products_count ?? cat.count ?? null;

  return `
    <a class="group flex flex-col bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
       href="${page}?category=${encodeURIComponent(slug)}">
      <div class="relative aspect-[16/10] overflow-hidden bg-surface-container-low">
        <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="${img}" alt="${name}" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=this.src.replace('.jpg','.png')}" />
        ${count != null ? `<div class="absolute top-2 right-2 bg-white/90 text-xs font-semibold px-2 py-0.5 rounded">${count} réf.</div>` : ''}
      </div>
      <div class="p-space-md flex flex-col flex-1">
        <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-primary transition-colors">${name}</h3>
        ${desc ? `<p class="text-body-sm text-on-surface-variant mt-1 line-clamp-2">${desc}</p>` : ''}
        <span class="inline-flex items-center gap-1 mt-auto pt-space-sm font-semibold text-primary group-hover:translate-x-1 transition-transform">
          Explorer <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
        </span>
      </div>
    </a>
  `;
}


async function loadProducts(options = {}) {
  const {
    containerId = 'product-grid',
    category = null,
    sort = null,
    limit = null,
    page = null,
    minPrice = null,
    maxPrice = null,
    brand = null,
    q = null,
    inStock = false,
    promo = false,
    attrs = null,
  } = options;

  const grid = document.getElementById(containerId);
  const loading = document.getElementById(containerId + '-loading') || document.getElementById('products-loading');
  const empty = document.getElementById(containerId + '-empty') || document.getElementById('products-empty');
  const errorEl = document.getElementById(containerId + '-error') || document.getElementById('products-error');

  if (!grid) return;

  if (loading) loading.classList.remove('hidden');
  if (empty) empty.classList.add('hidden');
  if (errorEl) errorEl.classList.add('hidden');

  try {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    if (limit) params.set('limit', String(limit));
    if (page) params.set('page', String(page));
    if (minPrice != null) params.set('min_price', String(minPrice));
    if (maxPrice != null) params.set('max_price', String(maxPrice));
    if (brand) params.set('brand', brand);
    if (q) params.set('q', q);
    if (inStock) params.set('in_stock', '1');
    if (promo) params.set('promo', '1');
    if (attrs && typeof attrs === 'object') {
      Object.entries(attrs).forEach(([code, value]) => {
        if (value != null && value !== '') params.set(`attr[${code}]`, value);
      });
    }

    const qs = params.toString();
    const path = '/storefront/products' + (qs ? `?${qs}` : '');

    const json = await StorefrontAPI.api(path);
    const list = Array.isArray(json) ? json : (json.data || []);

    if (!list.length) {
      if (empty) empty.classList.remove('hidden');
      return;
    }

    grid.innerHTML = list.map(p => renderProductCard(p)).join('');

    // Pagination
    const pag = document.getElementById(containerId + '-pagination') || document.getElementById('pagination');
    if (pag && json.current_page) {
      const cur = json.current_page;
      const last = json.last_page;
      let html = '';
      if (cur > 1) html += `<button onclick="window.loadCategoryPage && window.loadCategoryPage(${cur-1})" class="px-4 py-2 border rounded">Précédent</button>`;
      html += `<span class="px-4 py-2">Page ${cur} / ${last}</span>`;
      if (cur < last) html += `<button onclick="window.loadCategoryPage && window.loadCategoryPage(${cur+1})" class="px-4 py-2 border rounded">Suivant</button>`;
      pag.innerHTML = html;
      pag.classList.remove('hidden');
    }
  } catch (err) {
    console.error(err);
    if (errorEl) {
      errorEl.textContent = 'Impossible de charger les produits.';
      errorEl.classList.remove('hidden');
    }
  } finally {
    if (loading) loading.classList.add('hidden');
  }
}

function renderProductCard(product) {
  const img = StorefrontAPI.mediaUrl(product.media?.[0]) || product.image || StorefrontAPI.PLACEHOLDER;
  const variant = product.variants?.[0] || {};
  const price = Number(variant.price ?? product.price ?? 0);
  const compare = variant.compare_at_price ?? product.compare_at_price ?? null;
  const name = product.name || 'Produit';
  const slug = product.slug || product.id;
  const brand = (product.brand?.name || product.brand_name || '').toUpperCase();
  const inStock = variant.inventory ? (variant.inventory.on_hand - variant.inventory.reserved) > 0 : true;
  const href = `product.html?slug=${encodeURIComponent(slug)}`;
  const chars = (product.attribute_values || product.attributeValues || [])
    .map(av => av.value_text ?? av.value_integer ?? av.value_decimal ?? '')
    .filter(Boolean).slice(0, 3);
  const chips = chars.map(c => `<span style="padding:3px 8px;background:#f4f3f1;color:#5a5f62;font-size:11px;border-radius:6px">${c}</span>`).join('');

  return `
    <div onclick="window.location.href='${href}'" style="cursor:pointer;background:#fff;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:12px;display:flex;flex-direction:column;height:100%">
      <div style="position:relative;width:100%;aspect-ratio:4/3;background:#f6f5f3;border-radius:10px;overflow:hidden">
        <img src="${img}" alt="${name}" style="width:100%;height:100%;object-fit:cover;object-position:center" />
        <button aria-label="Favoris" type="button" onclick="event.stopPropagation()" style="position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:0;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1);cursor:pointer;display:flex;align-items:center;justify-content:center">
          <span class="material-symbols-outlined" style="font-size:18px;color:#5a5f62">favorite</span>
        </button>
      </div>
      <div style="margin-top:10px;flex:1;display:flex;flex-direction:column">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#8a817c">
          <span>${brand}</span>
          <span style="color:#2e7d32;font-weight:600">${inStock ? '● EN STOCK' : 'SUR COMMANDE'}</span>
        </div>
        <h3 style="margin:6px 0 0;font-size:14px;font-weight:600;line-height:1.35;color:#1a1c1a">${name}</h3>
        ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${chips}</div>` : ''}
      </div>
      <div style="margin-top:12px">
        <div style="margin-bottom:10px">
          <span style="font-size:18px;font-weight:800;color:#1a1c1a">${StorefrontAPI.formatPrice(price)} TTC</span>
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" style="flex:1;background:#9d3e00;color:#fff;border:0;border-radius:8px;padding:10px 12px;font-weight:700;cursor:pointer" onclick="event.stopPropagation(); window.quickBuy && window.quickBuy('${variant.id || ''}', '${slug}')">Acheter</button>
          <button type="button" style="width:42px;height:42px;display:flex;align-items:center;justify-content:center;border:1px solid #e7e5e4;border-radius:8px;background:#fff;cursor:pointer" onclick="event.stopPropagation(); window.quickAddToCart && window.quickAddToCart('${variant.id || ''}')">
            <span class="material-symbols-outlined" style="font-size:20px;color:#5a5f62">shopping_bag</span>
          </button>
        </div>
      </div>
    </div>`;
}


document.addEventListener('DOMContentLoaded', () => {
  loadLayout();
});

window.StorefrontAPI = {
  ...window.StorefrontAPI,
  loadLayout,
  loadCategories,
  loadProducts,
  renderCategoryCard,
  renderProductCard,
};


// Hide subcategory UI when a category has no children
window.hideEmptySubcategories = function(container) {
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  if (!el) return;
  const items = el.querySelectorAll('[data-subcategory], .subcategory, .subcat');
  if (!items.length) {
    const block = document.getElementById('subcategory-block') || document.querySelector('.subcategories');
    if (block) block.remove();
  }
};

window.quickAddToCart = async function(variantId) {
  if (!variantId) { alert('Variante indisponible'); return; }
  try {
    if (typeof addToCart === 'function') {
      await addToCart(variantId, 1);
      if (typeof refreshCartBadge === 'function') refreshCartBadge();
      if (typeof showCartToast === 'function') showCartToast('Ajouté au panier', '');
    }
  } catch (err) {
    console.error(err);
    alert("Impossible d'ajouter au panier");
  }
};

window.quickBuy = async function(variantId) {
  if (variantId) await window.quickAddToCart(variantId);
  window.location.href = 'checkout.html';
};


    const legal = document.getElementById('footer-legal');
    if (legal && data.footer?.legal_text) legal.textContent = data.footer.legal_text;

    document.querySelectorAll('[data-store-name]').forEach(el => {
      el.textContent = data.store?.name || el.textContent;
    });

    return data;
  } catch (err) {
    console.warn('Layout load failed:', err);
    return null;
  }
}

async function loadCategories(containerId = 'category-grid', options = {}) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  try {
    const json = await StorefrontAPI.api('/storefront/categories');
    let categories = json.data || json || [];
    if (!categories.length) return;
    const limit = options.limit;
    if (limit && limit > 0) categories = categories.slice(0, limit);
    grid.innerHTML = categories.map((cat, i) => renderCategoryCard(cat, options, i)).join('');
  } catch (err) {
    console.warn('Categories load failed:', err);
  }
}

function renderCategoryCard(cat, options = {}, index = 0) {
  const local = `category-${index + 1}.jpg`;
  const img = local;
  const name = cat.name || 'Collection';
  const slug = cat.slug || '';
  const page = options.page || 'category.html';
  const desc = cat.description || '';
  const count = cat.products_count ?? cat.count ?? null;

  return `
    <a class="group flex flex-col bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
       href="${page}?category=${encodeURIComponent(slug)}">
      <div class="relative aspect-[16/10] overflow-hidden bg-surface-container-low">
        <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" src="${img}" alt="${name}" onerror="if(!this.dataset.tried){this.dataset.tried=1;this.src=this.src.replace('.jpg','.png')}" />
        ${count != null ? `<div class="absolute top-2 right-2 bg-white/90 text-xs font-semibold px-2 py-0.5 rounded">${count} réf.</div>` : ''}
      </div>
      <div class="p-space-md flex flex-col flex-1">
        <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-primary transition-colors">${name}</h3>
        ${desc ? `<p class="text-body-sm text-on-surface-variant mt-1 line-clamp-2">${desc}</p>` : ''}
        <span class="inline-flex items-center gap-1 mt-auto pt-space-sm font-semibold text-primary group-hover:translate-x-1 transition-transform">
          Explorer <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
        </span>
      </div>
    </a>
  `;
}


async function loadProducts(options = {}) {
  const {
    containerId = 'product-grid',
    category = null,
    sort = null,
    limit = null,
    page = null,
    minPrice = null,
    maxPrice = null,
    brand = null,
    q = null,
    inStock = false,
    promo = false,
    attrs = null,
  } = options;

  const grid = document.getElementById(containerId);
  const loading = document.getElementById(containerId + '-loading') || document.getElementById('products-loading');
  const empty = document.getElementById(containerId + '-empty') || document.getElementById('products-empty');
  const errorEl = document.getElementById(containerId + '-error') || document.getElementById('products-error');

  if (!grid) return;

  if (loading) loading.classList.remove('hidden');
  if (empty) empty.classList.add('hidden');
  if (errorEl) errorEl.classList.add('hidden');

  try {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    if (limit) params.set('limit', String(limit));
    if (page) params.set('page', String(page));
    if (minPrice != null) params.set('min_price', String(minPrice));
    if (maxPrice != null) params.set('max_price', String(maxPrice));
    if (brand) params.set('brand', brand);
    if (q) params.set('q', q);
    if (inStock) params.set('in_stock', '1');
    if (promo) params.set('promo', '1');
    if (attrs && typeof attrs === 'object') {
      Object.entries(attrs).forEach(([code, value]) => {
        if (value != null && value !== '') params.set(`attr[${code}]`, value);
      });
    }

    const qs = params.toString();
    const path = '/storefront/products' + (qs ? `?${qs}` : '');

    const json = await StorefrontAPI.api(path);
    const list = Array.isArray(json) ? json : (json.data || []);

    if (!list.length) {
      if (empty) empty.classList.remove('hidden');
      return;
    }

    grid.innerHTML = list.map(p => renderProductCard(p)).join('');

    // Pagination
    const pag = document.getElementById(containerId + '-pagination') || document.getElementById('pagination');
    if (pag && json.current_page) {
      const cur = json.current_page;
      const last = json.last_page;
      let html = '';
      if (cur > 1) html += `<button onclick="window.loadCategoryPage && window.loadCategoryPage(${cur-1})" class="px-4 py-2 border rounded">Précédent</button>`;
      html += `<span class="px-4 py-2">Page ${cur} / ${last}</span>`;
      if (cur < last) html += `<button onclick="window.loadCategoryPage && window.loadCategoryPage(${cur+1})" class="px-4 py-2 border rounded">Suivant</button>`;
      pag.innerHTML = html;
      pag.classList.remove('hidden');
    }
  } catch (err) {
    console.error(err);
    if (errorEl) {
      errorEl.textContent = 'Impossible de charger les produits.';
      errorEl.classList.remove('hidden');
    }
  } finally {
    if (loading) loading.classList.add('hidden');
  }
}

function renderProductCard(product) {
  const img = StorefrontAPI.mediaUrl(product.media?.[0]) || product.image || StorefrontAPI.PLACEHOLDER;
  const variant = product.variants?.[0] || {};
  const price = Number(variant.price ?? product.price ?? 0);
  const compare = variant.compare_at_price ?? product.compare_at_price ?? null;
  const name = product.name || 'Produit';
  const slug = product.slug || product.id;
  const brand = (product.brand?.name || product.brand_name || '').toUpperCase();
  const inStock = variant.inventory ? (variant.inventory.on_hand - variant.inventory.reserved) > 0 : true;
  const href = `product.html?slug=${encodeURIComponent(slug)}`;
  const chars = (product.attribute_values || product.attributeValues || [])
    .map(av => av.value_text ?? av.value_integer ?? av.value_decimal ?? '')
    .filter(Boolean).slice(0, 3);
  const chips = chars.map(c => `<span style="padding:3px 8px;background:#f4f3f1;color:#5a5f62;font-size:11px;border-radius:6px">${c}</span>`).join('');

  return `
    <div onclick="window.location.href='${href}'" style="cursor:pointer;background:#fff;border-radius:12px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:12px;display:flex;flex-direction:column;height:100%">
      <div style="position:relative;width:100%;aspect-ratio:4/3;background:#f6f5f3;border-radius:10px;overflow:hidden">
        <img src="${img}" alt="${name}" style="width:100%;height:100%;object-fit:cover;object-position:center" />
        <button aria-label="Favoris" type="button" onclick="event.stopPropagation()" style="position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:0;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1);cursor:pointer;display:flex;align-items:center;justify-content:center">
          <span class="material-symbols-outlined" style="font-size:18px;color:#5a5f62">favorite</span>
        </button>
      </div>
      <div style="margin-top:10px;flex:1;display:flex;flex-direction:column">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#8a817c">
          <span>${brand}</span>
          <span style="color:#2e7d32;font-weight:600">${inStock ? '● EN STOCK' : 'SUR COMMANDE'}</span>
        </div>
        <h3 style="margin:6px 0 0;font-size:14px;font-weight:600;line-height:1.35;color:#1a1c1a">${name}</h3>
        ${chips ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">${chips}</div>` : ''}
      </div>
      <div style="margin-top:12px">
        <div style="margin-bottom:10px">
          <span style="font-size:18px;font-weight:800;color:#1a1c1a">${StorefrontAPI.formatPrice(price)} TTC</span>
        </div>
        <div style="display:flex;gap:8px">
          <button type="button" style="flex:1;background:#9d3e00;color:#fff;border:0;border-radius:8px;padding:10px 12px;font-weight:700;cursor:pointer" onclick="event.stopPropagation(); window.quickBuy && window.quickBuy('${variant.id || ''}', '${slug}')">Acheter</button>
          <button type="button" style="width:42px;height:42px;display:flex;align-items:center;justify-content:center;border:1px solid #e7e5e4;border-radius:8px;background:#fff;cursor:pointer" onclick="event.stopPropagation(); window.quickAddToCart && window.quickAddToCart('${variant.id || ''}')">
            <span class="material-symbols-outlined" style="font-size:20px;color:#5a5f62">shopping_bag</span>
          </button>
        </div>
      </div>
    </div>`;
}


document.addEventListener('DOMContentLoaded', () => {
  loadLayout();
});

window.StorefrontAPI = {
  ...window.StorefrontAPI,
  loadLayout,
  loadCategories,
  loadProducts,
  renderCategoryCard,
  renderProductCard,
};


// Hide subcategory UI when a category has no children
window.hideEmptySubcategories = function(container) {
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  if (!el) return;
  const items = el.querySelectorAll('[data-subcategory], .subcategory, .subcat');
  if (!items.length) {
    const block = document.getElementById('subcategory-block') || document.querySelector('.subcategories');
    if (block) block.remove();
  }
};

window.quickAddToCart = async function(variantId) {
  if (!variantId) { alert('Variante indisponible'); return; }
  try {
    if (typeof addToCart === 'function') {
      await addToCart(variantId, 1);
      if (typeof refreshCartBadge === 'function') refreshCartBadge();
      if (typeof showCartToast === 'function') showCartToast('Ajouté au panier', '');
    }
  } catch (err) {
    console.error(err);
    alert("Impossible d'ajouter au panier");
  }
};

window.quickBuy = async function(variantId) {
  if (variantId) await window.quickAddToCart(variantId);
  window.location.href = 'checkout.html';
};
