import test from 'node:test';
import assert from 'node:assert/strict';

import { formatDeadline, formatPrice, getOrderState, normalizeCatalog, validateOrderUrl } from '../public/js/catalog-model.js';

const responder = 'https://docs.google.com/forms/d/e/example_ID/viewform';
const image = { src: 'assets/products/shirt.webp', alt: 'Front of the shirt', width: 720, height: 480 };
const record = {
  id: 'shirt',
  name: 'Shirt',
  category: 'Apparel',
  status: 'open',
  price: 350,
  images: [image],
  orderUrl: responder
};

function state(overrides, imageState = 'ready', preview = false, now) {
  const [product] = normalizeCatalog([{ ...record, ...overrides }], preview);
  return getOrderState(product, imageState, now);
}

test('recognizes short, published, legacy, and account-scoped responder paths', () => {
  assert.equal(validateOrderUrl('https://forms.gle/TestCode'), 'https://forms.gle/TestCode');
  assert.equal(validateOrderUrl(responder + '?usp=dialog'), responder);
  assert.equal(validateOrderUrl('https://docs.google.com/forms/d/Example-Id/viewform/'),
    'https://docs.google.com/forms/d/Example-Id/viewform');
  assert.equal(validateOrderUrl('https://docs.google.com/forms/u/0/d/e/Example-Id/viewform'),
    'https://docs.google.com/forms/u/0/d/e/Example-Id/viewform');
});

test('rejects missing, unsafe, edit, submission, response-edit and unrecognized URLs', () => {
  for (const url of [
    undefined, '', 'javascript:void(0)', 'http://forms.gle/TestCode', 'https://forms.gle/',
    'https://forms.gle.example.invalid/TestCode', 'https://user@forms.gle/TestCode',
    'https://forms.gle:8443/TestCode', 'https://forms.gle/TestCode/extra', 'https://forms.gle/TestCode#fragment',
    'https://docs.google.com/forms/d/e/Example/edit', 'https://docs.google.com/forms/d/e/Example/formResponse',
    'https://docs.google.com/forms/d/e/Example/viewform?edit2=Example',
    'https://docs.google.com/forms/d/e/Example/viewanalytics', responder + '?entry.1=Example'
  ]) {
    assert.equal(validateOrderUrl(url), null, String(url));
  }
});

test('preview defaults to blocking orders and discards URLs', () => {
  for (const preview of [true, undefined, null, 'false']) {
    const [product] = normalizeCatalog([record], preview);
    assert.equal(product.orderUrl, null);
    assert.equal(getOrderState(product, 'ready').status, 'preview');
  }
  assert.equal(state({ status: 'preview' }).url, null);
});

test('a live order requires an open status, PHP price, responder URL and loaded official primary image', () => {
  assert.deepEqual(state({}), { status: 'open', label: 'Open for Orders', note: '', url: responder });
  for (const overrides of [
    { price: null }, { price: '' }, { price: '350' }, { price: 0 }, { price: -5 }, { price: 0.001 },
    { currency: 'USD' }, { orderUrl: '' }, { orderUrl: 'https://example.invalid' },
    { images: [] }, { images: [{ ...image, src: 'assets/preview/shirt.webp' }] },
    { images: [{ ...image, illustrative: true }] }, { images: [{ ...image, width: 0 }, image] },
    { images: [{ ...image, src: 'https://example.invalid/image.jpg' }] }, { orderDeadline: '2035-02-30' }
  ]) {
    const unavailable = state(overrides);
    assert.equal(unavailable.url, null);
    assert.equal(unavailable.status, 'unavailable');
  }
  assert.equal(state({}, 'pending').url, null);
  assert.equal(state({}, 'failed').url, null);
  for (const status of ['closed', 'coming-soon', 'unavailable', 'unknown']) {
    assert.equal(state({ status }).url, null);
  }
});

test('the deadline remains open until the campaign date ends in Manila', () => {
  const orderDeadline = '2035-01-20';
  const [product] = normalizeCatalog([{ ...record, orderDeadline }], false);
  assert.equal(formatDeadline(product.orderDeadline), 'January 20, 2035 (Philippine time)');
  assert.equal(state({ orderDeadline }, 'ready', false, Date.parse('2035-01-20T15:59:59.999Z')).url, responder);
  const closed = state({ orderDeadline }, 'ready', false, Date.parse('2035-01-20T16:00:00Z'));
  assert.equal(closed.status, 'closed');
  assert.equal(closed.url, null);
});

test('ignores invalid or ambiguous records and handles unknown prices', () => {
  assert.deepEqual(normalizeCatalog(null, false), []);
  assert.deepEqual(normalizeCatalog([null, record, { ...record }, { ...record, id: 'bad identifier' }], false), []);
  const sorted = normalizeCatalog([
    { ...record, id: 'last' },
    { ...record, id: 'first', displayOrder: 1, price: null }
  ], false);
  assert.deepEqual(sorted.map(product => product.id), ['first', 'last']);
  assert.equal(formatPrice(sorted[0].price), 'Price to be announced');
  assert.equal(formatPrice(sorted[1].price), '₱350.00');
});
