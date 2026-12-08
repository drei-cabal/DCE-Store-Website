import { previewMode, products } from '../catalog.js';
import { normalizeCatalog } from './catalog-model.js';
import { mountCatalog } from './catalog-view.js';

const isPreview = previewMode !== false;
mountCatalog(normalizeCatalog(products, isPreview), isPreview);
