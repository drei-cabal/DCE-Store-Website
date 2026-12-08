import { previewMode, products } from '../catalog.js';
import { normalizeCatalog } from './catalog-model.js';
import { mountCatalog } from './catalog-view.js';
import { createImage } from './product-view.js';

function renderHero(catalog, isPreview) {
  const featured = catalog.find(product => product.featured && product.status !== 'preview' &&
    product.images[0] && !product.images[0].illustrative);
  const artwork = isPreview ? {
    src: 'assets/preview/collection.webp',
    width: 1040,
    height: 690,
    alt: 'Illustrative graphite DCE shirt with gold lettering and a cyan-striped lanyard on gray concrete'
  } : featured?.images[0];
  if (!artwork) return;

  const hero = document.querySelector('.hero-art');
  const caption = hero.querySelector('figcaption');
  const image = createImage(artwork, 'eager');
  image.fetchPriority = 'high';
  if (isPreview) {
    image.srcset = 'assets/preview/collection-small.webp 560w, assets/preview/collection-medium.webp 760w, assets/preview/collection.webp 1040w';
    image.sizes = '(min-width: 90rem) 690px, (min-width: 48rem) 49vw, 92vw';
  }
  image.addEventListener('load', () => {
    caption.textContent = isPreview ? 'Illustrative artwork' : 'Featured: ' + featured.name;
    caption.hidden = false;
  }, { once: true });
  image.addEventListener('error', () => image.remove(), { once: true });
  hero.insertBefore(image, caption);
  image.src = artwork.src;
}

const isPreview = previewMode !== false;
const catalog = normalizeCatalog(products, isPreview);
renderHero(catalog, isPreview);
mountCatalog(catalog, isPreview);
