import { formatDeadline, formatPrice, getOrderState } from './catalog-model.js';

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

export function createImage(asset, loading = 'lazy') {
  const image = new Image(asset.width, asset.height);
  image.alt = asset.alt;
  image.loading = loading;
  image.decoding = 'async';
  return image;
}

function productMedia(asset, onImageState, loading = 'lazy') {
  const media = element('div', 'product-media');
  const fallback = element('p', 'image-message', 'Product image pending');
  media.append(fallback);
  if (!asset) return media;

  const image = createImage(asset, loading);
  image.addEventListener('load', () => {
    fallback.hidden = true;
    onImageState?.('ready');
  }, { once: true });
  image.addEventListener('error', () => {
    image.remove();
    fallback.hidden = false;
    onImageState?.('failed');
  }, { once: true });
  media.append(image);
  image.src = asset.src;
  return media;
}

function priceLabel(product) {
  const price = element('p', 'product-price', formatPrice(product.price));
  price.toggleAttribute('data-pending', product.price === null);
  return price;
}

function productMeta(product) {
  return element('p', 'product-meta', [product.category, product.campaign].filter(Boolean).join(' / '));
}

function orderControls(item) {
  const status = element('span', 'status');
  const action = element('div', 'order-action');
  const note = element('p', 'order-note');
  const link = element('a', 'button button-accent', 'Order Now');
  const arrow = element('span', '', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  link.append(arrow);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', 'Order Now: ' + item.product.name + ' (official Google Form, opens in a new tab)');
  action.append(note);

  function refresh() {
    const state = getOrderState(item.product, item.imageState);
    status.dataset.status = state.status;
    status.textContent = state.label;
    if (state.url) {
      link.href = state.url;
      if (link.parentNode !== action) action.prepend(link);
      note.textContent = 'Official Google Form';
    } else {
      link.removeAttribute('href');
      link.remove();
      note.textContent = state.note;
    }
    action.hidden = !state.url && !state.note;
  }

  link.addEventListener('click', event => {
    if (!getOrderState(item.product, item.imageState).url) {
      event.preventDefault();
      refresh();
    }
  });
  refresh();
  return { status, action, refresh };
}

export function createProductCard(item, openDetails, onImageState) {
  const { product } = item;
  const order = orderControls(item);
  const card = element('article', 'product-card');
  const visual = element('div', 'product-visual');
  const primary = product.images[0];
  const media = productMedia(primary, state => {
    item.imageState = state;
    order.refresh();
    onImageState();
  });
  visual.append(media, order.status);
  if (primary?.illustrative && product.status !== 'preview') {
    visual.append(element('span', 'image-caption', 'Illustrative image'));
  }

  const content = element('div', 'card-content');
  const title = element('h3', '', product.name);
  title.id = 'product-' + product.id;
  card.setAttribute('aria-labelledby', title.id);
  content.append(productMeta(product), title, priceLabel(product));
  if (product.description) content.append(element('p', 'product-description', product.description));

  const actions = element('div', 'card-actions');
  const details = element('button', 'button button-outline', 'View Details');
  details.type = 'button';
  details.setAttribute('aria-haspopup', 'dialog');
  details.setAttribute('aria-label', 'View Details: ' + product.name);
  details.addEventListener('click', () => openDetails(item, details));
  actions.append(details, order.action);
  content.append(actions);
  card.append(visual, content);

  return { card, refresh: order.refresh };
}

function productFacts(product) {
  const facts = element('dl', 'detail-facts');
  const values = [
    ['Available sizes', product.sizes.join(', ')],
    ['Variants', product.variants.join(', ')],
    ['Material', product.material],
    ['Size chart', typeof product.sizeChart === 'string' ? product.sizeChart : null],
    ['Ordering deadline', formatDeadline(product.orderDeadline)],
    ['Ordering instructions', product.orderInstructions],
    ['Payment instructions', product.paymentInstructions],
    ['Campaign policies', product.policies]
  ];
  for (const [label, value] of values) {
    if (!value) continue;
    const fact = element('div');
    fact.append(element('dt', '', label), element('dd', '', value));
    facts.append(fact);
  }
  return facts;
}

function productGallery(product) {
  const gallery = element('div', 'detail-gallery');
  for (const [index, asset] of product.images.entries()) {
    if (!asset) continue;
    const figure = element('figure');
    figure.append(productMedia(asset, undefined, index === 0 ? 'eager' : 'lazy'));
    const caption = [asset.caption, asset.illustrative ? 'Illustrative image' : ''].filter(Boolean).join(' · ');
    if (caption) figure.append(element('figcaption', '', caption));
    gallery.append(figure);
  }
  return gallery;
}

export function setupProductDetails(dialog) {
  const content = dialog.querySelector('.dialog-content');
  let activeItem;
  let trigger;
  let refreshOrder;

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    const focus = document.activeElement;
    content.replaceChildren();
    if ((focus === document.body || dialog.contains(focus)) && trigger?.isConnected) trigger.focus();
    activeItem = trigger = refreshOrder = null;
  });

  return {
    open(item, opener) {
      activeItem = item;
      trigger = opener;
      const { product } = item;
      const order = orderControls(item);
      refreshOrder = order.refresh;
      const copy = element('div', 'detail-copy');
      const title = element('h2', '', product.name);
      title.id = 'product-details-title';
      title.tabIndex = -1;
      copy.append(productMeta(product), title, order.status, priceLabel(product), order.action);
      if (product.description) copy.append(element('p', 'product-description', product.description));

      const facts = productFacts(product);
      if (facts.childElementCount) copy.append(facts);
      if (product.sizeChart && typeof product.sizeChart !== 'string') {
        const chart = element('figure', 'size-chart');
        const image = createImage(product.sizeChart);
        const caption = element('figcaption', '', product.sizeChart.caption || 'Size chart');
        image.addEventListener('error', () => {
          image.remove();
          caption.textContent = 'Size chart image unavailable';
        }, { once: true });
        chart.append(image, caption);
        image.src = product.sizeChart.src;
        copy.append(chart);
      }
      const gallery = productGallery(product);
      content.replaceChildren(copy);
      if (gallery.childElementCount) content.append(gallery);
      dialog.showModal();
      content.scrollTop = 0;
      title.focus({ preventScroll: true });
    },
    refresh(item = activeItem) {
      if (item === activeItem) refreshOrder?.();
    }
  };
}
