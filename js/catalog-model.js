const statusLabels = {
  preview: 'Preview',
  open: 'Open for Orders',
  'coming-soon': 'Coming Soon',
  closed: 'Orders Closed',
  unavailable: 'Unavailable'
};

const pesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });
const deadlineFormat = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'long',
  timeZone: 'Asia/Manila'
});

const cleanText = value => typeof value === 'string' ? value.trim() : '';
const cleanList = value => Array.isArray(value) ? value.map(cleanText).filter(Boolean) : [];

export function validateOrderUrl(value) {
  // Only responder paths and Google's optional sharing-source parameter are accepted.
  const input = cleanText(value);
  const match = /^(https:\/\/(?:forms\.gle\/[a-zA-Z0-9]+|docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[a-zA-Z0-9_-]+\/viewform))\/?(?:\?usp=[a-zA-Z0-9_-]+)?$/.exec(input);
  return match?.[1] ?? null;
}

function normalizeImage(record) {
  const src = cleanText(record?.src);
  const alt = cleanText(record?.alt);
  if (!/^assets\/(?:products|preview)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|avif|png|jpe?g|svg)$/i.test(src) || !alt) return null;
  const { width, height } = record;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) return null;

  return {
    src, alt, width, height,
    caption: cleanText(record.caption),
    illustrative: !src.startsWith('assets/products/') || record.illustrative === true
  };
}

function normalizeDeadline(value) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const day = Date.parse(value + 'T00:00:00Z');
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== value) return NaN;

  // A campaign date ends at midnight in Manila, 16 hours after UTC midnight.
  return day + 16 * 60 * 60 * 1000;
}

export function normalizeCatalog(records, previewMode) {
  if (!Array.isArray(records)) return [];

  const idCounts = new Map();
  for (const record of records) {
    const id = cleanText(record?.id);
    idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  }

  return records.flatMap(record => {
    const id = cleanText(record?.id);
    const name = cleanText(record?.name);
    const category = cleanText(record?.category);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || idCounts.get(id) !== 1 || !name || !category) return [];

    const status = Object.hasOwn(statusLabels, record.status) ? record.status : 'unavailable';
    const price = Number.isFinite(record.price) && record.price >= 0.01 &&
      (record.currency === 'PHP' || record.currency === undefined) ? record.price : null;

    return [{
      id, name, category, price,
      status: previewMode !== false ? 'preview' : status,
      campaign: cleanText(record.campaign),
      description: cleanText(record.description),
      images: Array.isArray(record.images) ? record.images.map(normalizeImage) : [],
      sizes: cleanList(record.sizes),
      variants: cleanList(record.variants),
      sizeChart: typeof record.sizeChart === 'string' ? cleanText(record.sizeChart) : normalizeImage(record.sizeChart),
      material: cleanText(record.material),
      orderDeadline: normalizeDeadline(record.orderDeadline),
      orderInstructions: cleanText(record.orderInstructions),
      paymentInstructions: cleanText(record.paymentInstructions),
      policies: cleanText(record.policies),
      orderUrl: previewMode === false && status === 'open' ? validateOrderUrl(record.orderUrl) : null,
      featured: record.featured === true,
      displayOrder: Number.isFinite(record.displayOrder) ? record.displayOrder : Infinity
    }];
  }).sort((first, second) => first.displayOrder - second.displayOrder);
}

export function getOrderState(product, imageState = 'pending', now = Date.now()) {
  let status = product.status;
  let note = '';
  let url = null;

  if (status === 'open') {
    if (Number.isFinite(product.orderDeadline) && now >= product.orderDeadline) {
      status = 'closed';
    } else if (Number.isNaN(product.orderDeadline) || !product.orderUrl || product.price === null ||
      !product.images[0] || product.images[0].illustrative || imageState === 'failed') {
      status = 'unavailable';
      note = 'Official ordering information is incomplete.';
    } else if (imageState === 'ready') {
      url = product.orderUrl;
    } else {
      status = 'unavailable';
      note = 'Order link appears after the product image loads.';
    }
  }

  return { status, label: statusLabels[status], note, url };
}

export function formatPrice(price) {
  return price === null ? 'Price to be announced' : pesos.format(price);
}

export function formatDeadline(deadline) {
  if (!Number.isFinite(deadline)) return '';
  return deadlineFormat.format(deadline - 1) + ' (Philippine time)';
}
