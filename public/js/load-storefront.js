(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  const desktop = window.matchMedia('(min-width: 48rem)');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = !desktop.matches && !open;
  }

  function syncLayout() {
    const restoreFocus = !desktop.matches && nav.contains(document.activeElement);
    toggle.hidden = desktop.matches;
    setMenu(false);
    if (restoreFocus) toggle.focus();
  }

  toggle.addEventListener('click', () => setMenu(nav.hidden));
  for (const link of nav.querySelectorAll('a')) {
    link.addEventListener('click', () => setMenu(false));
  }
  toggle.closest('header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      toggle.focus();
      setMenu(false);
    }
  });

  desktop.addEventListener('change', syncLayout);
  syncLayout();

  const message = document.querySelector('#catalog-message');

  if (!message) {
    if (window.location.protocol !== 'file:' && document.querySelector('#hero-art')) {
      import('./main.js').catch(error => console.error('The homepage artwork failed to load.', error));
    }
    return;
  }

  function showRecovery(text, control) {
    message.closest('.shop').removeAttribute('data-loading');
    message.hidden = false;
    message.textContent = text;
    control.hidden = false;
  }

  if (window.location.protocol === 'file:') {
    showRecovery('Start the local Wrangler preview to load the merchandise catalog.',
      document.querySelector('#catalog-preview-link'));
    return;
  }

  import('./shop.js').catch(error => {
    console.error('The merchandise catalog failed to load.', error);
    const reload = document.querySelector('#catalog-reload');
    reload.addEventListener('click', () => window.location.reload());
    showRecovery('Merchandise couldn’t load. Reload the page to try again.', reload);
  });
})();
