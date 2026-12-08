import { createProductCard, setupProductDetails } from './product-view.js';

export function mountCatalog(products, isPreview) {
  const grid = document.querySelector('#product-grid');
  const message = document.querySelector('#catalog-message');
  const toolbar = document.querySelector('.catalog-toolbar');
  const filters = document.querySelector('.category-filters');
  const count = document.querySelector('.result-count');
  const details = setupProductDetails(document.querySelector('#product-details'));
  const categories = [...new Set(products.map(product => product.category))];
  let selected = null;

  document.querySelector('#preview-note').hidden = !isPreview;
  toolbar.hidden = false;

  const entries = products.map(product => {
    const item = { product, imageState: 'pending' };
    const view = createProductCard(item, details.open, () => details.refresh(item));
    return { product, ...view };
  });
  grid.append(...entries.map(entry => entry.card));

  function showCategory(category) {
    selected = category;
    let visibleCount = 0;
    for (const { product, card } of entries) {
      card.hidden = category !== null && product.category !== category;
      if (!card.hidden) visibleCount++;
    }

    count.textContent = visibleCount + (visibleCount === 1 ? ' item' : ' items');
    message.hidden = visibleCount !== 0;
    if (visibleCount === 0) message.textContent = 'No merchandise is listed right now. Check back for department updates.';
  }

  if (categories.length > 1) {
    for (const category of [null, ...categories]) {
      const button = document.createElement('button');
      button.className = 'button button-outline';
      button.type = 'button';
      button.textContent = category ?? 'All products';
      button.setAttribute('aria-pressed', String(category === selected));
      button.addEventListener('click', () => {
        if (category === selected) return;
        filters.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        showCategory(category);
      });
      filters.append(button);
    }
    filters.hidden = false;
  }

  let deadlineTimer;
  function refreshOrders() {
    window.clearTimeout(deadlineTimer);
    const now = Date.now();
    let nextDeadline = Infinity;
    for (const { product, refresh } of entries) {
      if (product.status !== 'open') continue;
      refresh();
      if (product.orderDeadline > now) nextDeadline = Math.min(nextDeadline, product.orderDeadline);
    }
    details.refresh();
    if (Number.isFinite(nextDeadline)) {
      deadlineTimer = window.setTimeout(refreshOrders, Math.min(nextDeadline - now, 2_147_483_647));
    }
  }

  showCategory(null);
  grid.closest('.shop').removeAttribute('data-loading');
  if (products.some(product => product.status === 'open' && Number.isFinite(product.orderDeadline))) {
    refreshOrders();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshOrders();
    });
    window.addEventListener('pageshow', refreshOrders);
  }
}
