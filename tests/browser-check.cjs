const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const axe = require('axe-core');

const base = process.env.DCE_TEST_URL || 'http://127.0.0.1:4173/';
const shopPage = new URL('shop.html', base).href;
const screenshots = process.env.DCE_SCREENSHOTS;
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920];
const approvedPhoto = { src: 'assets/products/approved.webp', alt: 'Front of the example shirt', width: 720, height: 480 };
const form = 'https://docs.google.com/forms/d/e/testFixture/viewform';
const shortForm = 'https://forms.gle/TestFixture';
const samplePhoto = path.resolve(__dirname, '../public/assets/preview/shirt.webp');
const fixture = {
  id: 'live-item', name: 'Example Shirt', category: 'Apparel', status: 'open',
  campaign: 'Example campaign', price: 375, description: 'Example product description.',
  images: [approvedPhoto, { ...approvedPhoto, alt: 'Back of the example shirt', caption: 'Back view' }],
  sizes: ['S', 'M'], variants: ['Forest'], material: 'Cotton',
  sizeChart: 'Small: 48 cm wide\nMedium: 51 cm wide',
  orderInstructions: 'Review your order in the form.', paymentInstructions: 'See the official form.',
  policies: 'See the campaign instructions.', orderDeadline: '2099-01-01', featured: true, orderUrl: form
};

async function visible(locator) {
  await locator.waitFor({ state: 'visible' });
}

async function absent(locator) {
  assert.equal(await locator.count(), 0);
}

async function runAxe(page, name) {
  // Evaluation loads axe through Playwright without changing the site's CSP.
  await page.evaluate(axe.source);
  const result = await page.evaluate(() => window.axe.run({
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
  }));
  assert.deepEqual(result.violations.map(rule => ({ id: rule.id, targets: rule.nodes.map(node => node.target) })), [], name);
  console.log('axe zero violations:', name);
}

async function replaceCatalog(page, products, preview) {
  await page.route('**/catalog.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: 'export const products = ' + JSON.stringify(products) + '; export const previewMode = ' + JSON.stringify(preview)
  }));
  await page.route('**/assets/products/approved.webp', route => route.fulfill({
    path: samplePhoto, contentType: 'image/webp'
  }));
}

async function checkLayouts(browser) {
  const page = await browser.newPage();
  const errors = [];
  const external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', request => {
    if (new URL(request.url()).origin !== new URL(base).origin) external.push(request.url());
  });

  for (const width of widths) {
    await page.setViewportSize({ width, height: width >= 768 ? 900 : 844 });
    assert.equal((await page.goto(base)).status(), 200);
    await visible(page.getByText('Illustrative artwork', { exact: true }));
    await absent(page.getByRole('article'));
    await visible(page.getByRole('heading', { name: 'About DCE Store' }));
    if (width === 390 || width === 1440) {
      await page.evaluate(() => window.scrollTo(0, 180));
      assert.ok(await page.evaluate(() => window.scrollY > 0));
      assert.equal(await page.locator('.site-header').evaluate(header => Math.round(header.getBoundingClientRect().top)), 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      if (screenshots) {
        fs.mkdirSync(screenshots, { recursive: true });
        await page.screenshot({
          path: path.join(screenshots, width === 390 ? 'mobile.jpg' : 'desktop.jpg'),
          fullPage: true, quality: 87, animations: 'disabled'
        });
      }
      await runAxe(page, width + 'px home');
    }
    await page.getByRole('link', { name: 'Browse merchandise' }).click();
    await page.waitForURL(/\/shop(?:\.html)?$/);
    await visible(page.getByRole('article', { name: 'Department Shirt' }));
    assert.equal(await page.getByRole('article').count(), 3);

    const layout = await page.evaluate(() => ({
      outerWidth: document.documentElement.scrollWidth,
      shopTop: Math.round(document.querySelector('.shop').getBoundingClientRect().top),
      scrollbar: getComputedStyle(document.documentElement).scrollbarWidth,
      columns: getComputedStyle(document.querySelector('.product-grid')).gridTemplateColumns.split(' ').length,
      filterHeights: [...document.querySelectorAll('.category-filters button')].map(button => button.getBoundingClientRect().height)
    }));
    assert.equal(layout.outerWidth, width, width + 'px horizontal scroll');
    assert.equal(layout.scrollbar, 'none');
    assert.equal(layout.columns, width < 608 ? 1 : width < 928 ? 2 : 3);
    assert.ok(layout.filterHeights.every(height => height >= 44));
    if (width < 768) await visible(page.getByRole('button', { name: 'Menu' }));
    else await visible(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }));
    console.log(width + 'px:', JSON.stringify(layout));

    if (width === 390 || width === 1440) {
      for (const image of await page.locator('.product-media img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(photo => photo.decode());
      }
      if (width === 390) {
        await page.evaluate(() => window.scrollTo(0, 180));
        assert.ok(await page.evaluate(() => window.scrollY > 0));
        assert.equal(await page.locator('.site-header').evaluate(header => Math.round(header.getBoundingClientRect().top)), 0);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      if (screenshots) {
        fs.mkdirSync(screenshots, { recursive: true });
        await page.screenshot({
          path: path.join(screenshots, width === 390 ? 'shop-mobile.jpg' : 'shop-desktop.jpg'),
          fullPage: true, quality: 87, animations: 'disabled'
        });
      }
      await runAxe(page, width + 'px catalog');
    }
  }

  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await page.close();
}

async function checkSafeArea(browser) {
  const scenarios = [
    { viewport: { width: 390, height: 844 }, insets: { top: 59, bottom: 34, left: 0, right: 0 } },
    { viewport: { width: 700, height: 390 }, insets: { top: 0, bottom: 21, left: 47, right: 47 } }
  ];
  for (const { viewport, insets } of scenarios) {
    const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true });
    try {
      const session = await page.context().newCDPSession(page);
      await session.send('Emulation.setSafeAreaInsetsOverride', { insets });
      for (const url of [base, shopPage]) {
        await page.goto(url);
        const header = page.locator('.site-header');
        const brand = header.locator('.wordmark');
        const menu = header.getByRole('button', { name: 'Menu' });
        const safe = ({ x, y, width, height }) =>
          x >= insets.left && x + width <= viewport.width - insets.right &&
          y >= insets.top && y + height <= viewport.height - insets.bottom;
        await visible(menu);
        assert.ok(safe(await brand.boundingBox()));
        assert.ok(safe(await menu.boundingBox()));
        const skip = page.getByRole('link', { name: 'Skip to content' });
        await skip.focus();
        assert.ok(safe(await skip.boundingBox()));
        await skip.blur();
        await page.evaluate(() => window.scrollTo(0, 180));
        assert.ok(await page.evaluate(() => window.scrollY > 0));
        assert.equal(Math.round((await header.boundingBox()).y), 0);
        assert.ok(safe(await brand.boundingBox()));
        await menu.tap();
        const shopLink = header.getByRole('link', { name: 'Shop', exact: true });
        await visible(shopLink);
        assert.ok(safe(await shopLink.boundingBox()));
        if (url === base) {
          await header.getByRole('link', { name: 'About', exact: true }).tap();
          const about = page.getByRole('heading', { name: 'About DCE Store' });
          assert.ok((await about.boundingBox()).y >= (await header.boundingBox()).height);
        }
      }
      const trigger = page.getByRole('button', { name: 'View Details: Department Shirt' });
      await page.locator('.menu-toggle').tap();
      await trigger.tap();
      const close = page.getByRole('dialog').getByRole('button', { name: /Close/ });
      assert.ok(await close.evaluate((button, insets) => {
        const { top, left, right, bottom } = button.closest('dialog').getBoundingClientRect();
        return top >= insets.top && left >= insets.left &&
          right <= innerWidth - insets.right && bottom <= innerHeight - insets.bottom;
      }, insets));
    } finally {
      await page.close();
    }
  }
  console.log('Portrait and landscape cutouts: sticky header, menu and dialog stay in the safe area');
}

async function checkInitialLayout(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  let releaseCatalog;
  const heldCatalog = new Promise(resolve => { releaseCatalog = resolve; });
  await page.route('**/catalog.js', async route => {
    await heldCatalog;
    await route.continue();
  });
  try {
    await page.goto(shopPage, { waitUntil: 'commit' });
    await page.waitForFunction(() => {
      const header = document.querySelector('.site-header');
      return header && getComputedStyle(header).position === 'sticky';
    });
    const position = () => page.getByRole('heading', { name: 'Merchandise' }).evaluate(heading => heading.getBoundingClientRect().top);
    const initialHeadingTop = await position();
    await visible(page.getByText('Loading merchandise…', { exact: true }));
    assert.ok(await page.locator('.site-footer').evaluate(footer => footer.getBoundingClientRect().top >= innerHeight - 1));
    releaseCatalog();
    await visible(page.getByRole('article', { name: 'Department Shirt' }));
    assert.equal(await position(), initialHeadingTop);
    console.log('Delayed catalog: stable heading and footer below the first viewport');
  } finally {
    releaseCatalog();
    await page.close();
  }
}

async function checkCatalogRecovery(browser) {
  const filePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  filePage.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  try {
    const file = pathToFileURL(path.resolve(__dirname, '../public/shop.html'));
    file.hash = 'shop';
    await filePage.goto(file.href);
    const preview = filePage.getByRole('link', { name: 'Open local preview' });
    await visible(preview);
    assert.equal(await preview.getAttribute('href'), 'http://127.0.0.1:8000/shop');
    assert.equal(await filePage.locator('.shop').getAttribute('data-loading'), null);
    await filePage.getByRole('button', { name: 'Menu' }).click();
    await visible(filePage.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }));
    assert.deepEqual(errors, []);
  } finally {
    await filePage.close();
  }

  const page = await browser.newPage();
  try {
    await page.route('**/catalog.js', route => route.fulfill({ status: 404 }));
    await page.goto(shopPage);
    await visible(page.getByText('Merchandise couldn’t load. Reload the page to try again.', { exact: true }));
    assert.equal(await page.locator('.shop').getAttribute('data-loading'), null);
    await absent(page.getByRole('article'));
    await page.unroute('**/catalog.js');
    await page.getByRole('button', { name: 'Reload page' }).click();
    await visible(page.getByRole('article', { name: 'Department Shirt' }));
    assert.equal(await page.getByRole('article').count(), 3);
  } finally {
    await page.close();
  }
  console.log('Direct-file guidance and recovery after a failed catalog request: pass');
}

async function checkLongDetails(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 600 }, hasTouch: true, isMobile: true });
  try {
    await replaceCatalog(page, [{
      ...fixture, description: 'Sample merchandise details. '.repeat(90)
    }], true);
    await page.goto(shopPage);
    const trigger = page.getByRole('button', { name: 'View Details: Example Shirt' });
    await trigger.tap();
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: /Close/ });
    const content = dialog.locator('.dialog-content');
    const scrolled = await content.evaluate(panel => {
      panel.scrollTop = panel.scrollHeight;
      return panel.scrollTop > 0;
    });
    assert.equal(scrolled, true);
    assert.equal(await close.evaluate(button => {
      const bounds = button.getBoundingClientRect();
      const dialogBounds = button.closest('dialog').getBoundingClientRect();
      return bounds.top >= dialogBounds.top && bounds.bottom <= dialogBounds.bottom;
    }), true);
    await close.tap();
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await trigger.evaluate(button => document.activeElement === button), true);
  } finally {
    await page.close();
  }
  console.log('Long mobile details scroll while Close stays available and restores focus');
}

async function checkKeyboard(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await page.goto(base);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await page.keyboard.press('Tab');
  assert.equal(await skip.evaluate(link => document.activeElement === link), true);
  await page.keyboard.press('Enter');
  assert.equal(await page.getByRole('main').evaluate(main => document.activeElement === main), true);

  await page.goto(base);
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  assert.equal(await menu.getAttribute('aria-expanded'), 'true');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Home');
  await page.keyboard.press('Escape');
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  assert.equal(await menu.evaluate(button => document.activeElement === button), true);
  await page.keyboard.press('Space');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Shop' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(/\/shop(?:\.html)?$/);
  assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  await visible(page.getByRole('heading', { name: 'Merchandise' }));

  const accessories = page.getByRole('button', { name: 'Accessories' });
  await accessories.focus();
  await page.keyboard.press('Space');
  assert.equal(await accessories.getAttribute('aria-pressed'), 'true');
  assert.equal(await accessories.evaluate(button => document.activeElement === button), true);
  assert.equal(await page.getByRole('status').textContent(), '1 item');
  await absent(page.getByRole('article', { name: 'Department Shirt' }));
  await page.getByRole('button', { name: 'Apparel', exact: true }).click();
  assert.equal(await page.getByRole('status').textContent(), '2 items');
  await page.getByRole('button', { name: 'All products' }).click();
  assert.equal(await page.getByRole('status').textContent(), '3 items');

  const trigger = page.getByRole('button', { name: 'View Details: Department Shirt' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Department Shirt' });
  await visible(dialog);
  assert.equal(await dialog.getByRole('heading').evaluate(heading => document.activeElement === heading), true);
  assert.match(await dialog.ariaSnapshot(), /heading "Department Shirt" \[level=2\]/);
  assert.match(await dialog.ariaSnapshot(), /Price to be announced/);
  await absent(dialog.getByRole('link', { name: /Order Now/ }));
  for (let index = 0; index < 5; index++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement === document.body ||
      Boolean(document.activeElement.closest('dialog'))), true);
  }
  await runAxe(page, '390px product dialog');
  if (screenshots) await page.screenshot({ path: path.join(screenshots, 'mobile-details.jpg'), quality: 87 });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(button => document.activeElement === button), true);
  await trigger.click();
  await dialog.getByRole('button', { name: /Close/ }).click();
  await dialog.waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.product-media img')).transitionDuration), '0s');
  await page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'About' }).click();
  await page.waitForURL(new URL('#about', base).href);
  const about = page.getByRole('heading', { name: 'About DCE Store' });
  assert.ok(await about.evaluate(heading => heading.getBoundingClientRect().top >=
    document.querySelector('.site-header').getBoundingClientRect().bottom));
  await visible(page.getByText(/It does not accept orders or payments/));
  const faq = page.getByText('Which email address should I use?', { exact: true });
  await faq.focus();
  await page.keyboard.press('Space');
  await visible(page.getByText(/^Use your official @umindanao/));
  await page.close();
  console.log('Keyboard, menu, filtering, reset, dialog focus and Escape, FAQs, reduced motion: pass');
}

async function checkOrderStates(browser) {
  const previewPage = await browser.newPage();
  await replaceCatalog(previewPage, [fixture], true);
  await previewPage.goto(shopPage);
  await visible(previewPage.getByText('Catalog preview.'));
  await visible(previewPage.getByRole('article').getByText('Preview', { exact: true }));
  await absent(previewPage.locator('a[href*="google.com/forms"], a[href*="forms.gle"]'));
  await previewPage.getByRole('button', { name: /View Details/ }).click();
  await visible(previewPage.getByRole('dialog'));
  await absent(previewPage.locator('a[href*="google.com/forms"], a[href*="forms.gle"]'));
  await previewPage.close();

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await replaceCatalog(page, [
    fixture,
    { ...fixture, id: 'closed', name: 'Closed item', status: 'closed' },
    { ...fixture, id: 'soon', name: 'Coming soon item', status: 'coming-soon' },
    { ...fixture, id: 'unavailable', name: 'Unavailable item', status: 'unavailable' },
    { ...fixture, id: 'invalid', name: 'Invalid form item', orderUrl: form.replace('viewform', 'edit') },
    { ...fixture, id: 'no-form', name: 'Missing form item', orderUrl: '' },
    { ...fixture, id: 'no-image', name: 'Missing image item', images: [] },
    { ...fixture, id: 'file-not-found', name: 'Broken image item', images: [{ ...approvedPhoto, src: 'assets/products/missing.webp' }] },
    { ...fixture, id: 'no-price', name: 'Unknown price item', price: null },
    { ...fixture, id: 'short', name: 'Short link item', category: 'Accessories', orderUrl: shortForm },
    { ...fixture, id: 'expired', name: 'Expired item', orderDeadline: '2000-01-01' }
  ], false);
  await page.context().route(form, route => route.fulfill({ body: 'Local form navigation fixture.' }));
  await page.goto(base);
  await visible(page.getByText('Featured: Example Shirt', { exact: true }));
  await page.goto(shopPage);
  const open = page.getByRole('article', { name: fixture.name, exact: true });
  await visible(open.getByText('Open for Orders', { exact: true }));
  await visible(open.getByText('₱375.00'));
  const link = open.getByRole('link', { name: /^Order Now/ });
  assert.equal(await link.getAttribute('href'), form);
  assert.equal(await link.getAttribute('target'), '_blank');
  assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');

  const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
  await popup.waitForLoadState('domcontentloaded');
  assert.equal(popup.url(), form);
  assert.equal(await popup.evaluate(() => window.opener), null);
  await popup.close();
  await page.getByRole('button', { name: 'View Details: Example Shirt' }).click();
  const details = page.getByRole('dialog', { name: 'Example Shirt' });
  await visible(details.getByRole('link', { name: /^Order Now/ }));
  await visible(details.getByRole('img', { name: 'Front of the example shirt' }));
  await visible(details.getByRole('img', { name: 'Back of the example shirt' }));
  for (const label of ['Available sizes', 'Variants', 'Material', 'Size chart', 'Ordering deadline',
    'Ordering instructions', 'Payment instructions', 'Campaign policies']) {
    await visible(details.getByText(label, { exact: true }));
  }
  await details.getByRole('button', { name: /Close/ }).click();

  for (const [name, status] of [
    ['Closed item', 'Orders Closed'], ['Coming soon item', 'Coming Soon'], ['Unavailable item', 'Unavailable'],
    ['Invalid form item', 'Unavailable'], ['Missing form item', 'Unavailable'], ['Missing image item', 'Unavailable'],
    ['Broken image item', 'Unavailable'], ['Unknown price item', 'Unavailable'], ['Expired item', 'Orders Closed']
  ]) {
    const item = page.getByRole('article', { name, exact: true });
    await visible(item.getByText(status, { exact: true }));
    await absent(item.getByRole('link', { name: /^Order Now/ }));
  }
  const broken = page.getByRole('article', { name: 'Broken image item' });
  await broken.scrollIntoViewIfNeeded();
  await visible(broken.getByText('Official ordering information is incomplete.'));
  await visible(broken.getByText('Product image pending'));
  await absent(broken.locator('img'));
  await visible(page.getByRole('article', { name: 'Missing image item' }).getByText('Product image pending'));
  await visible(page.getByRole('article', { name: 'Unknown price item' }).getByText('Price to be announced'));
  const short = page.getByRole('article', { name: 'Short link item' });
  await short.scrollIntoViewIfNeeded();
  const shortLink = short.getByRole('link', { name: /^Order Now/ });
  await visible(shortLink);
  assert.equal(await shortLink.getAttribute('href'), shortForm);
  await page.close();

  const empty = await browser.newPage();
  await replaceCatalog(empty, [], false);
  await empty.goto(shopPage);
  await visible(empty.getByText('No merchandise is listed right now.', { exact: false }));
  assert.equal(await empty.getByRole('status').textContent(), '0 items');
  await absent(empty.getByRole('article'));
  await empty.close();
  console.log('Preview guard, approved form navigation, image gates, 5 status labels, details data, empty catalog: pass');
}

async function run() {
  const browser = await chromium.launch({ channel: process.env.DCE_CHROME_CHANNEL || 'chrome', headless: true });
  console.log('Chromium', browser.version());
  try {
    await checkLayouts(browser);
    await checkSafeArea(browser);
    await checkInitialLayout(browser);
    await checkCatalogRecovery(browser);
    await checkKeyboard(browser);
    await checkLongDetails(browser);
    await checkOrderStates(browser);
    const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    await noJs.goto(shopPage);
    await visible(noJs.getByRole('navigation', { name: 'Main navigation' }));
    const fallback = noJs.locator('.catalog-fallback');
    await visible(fallback);
    assert.match(await fallback.textContent(), /Enable JavaScript to browse merchandise/);
    console.log('No-JavaScript navigation and catalog fallback: pass');
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
