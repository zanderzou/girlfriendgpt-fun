(() => {
  const list = document.currentScript?.previousElementSibling;
  if (!list || list.dataset.paged) return;
  const items = Array.from(list.children);
  const size = 10;
  if (items.length <= size || items.some(item => !(
    item.matches('a[href*="/blog/"]') || item.querySelector('a[href*="/blog/"]')
  ))) return;
  const total = Math.ceil(items.length / size);
  const displays = items.map(item => [item.style.display, item.style.getPropertyPriority('display')]);
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Blog pages');
  nav.style.cssText = 'display:flex;position:static;grid-column:1/-1;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:24px auto 8px;padding:0;width:100%;max-width:100%;color:inherit;font:inherit';
  list.dataset.paged = 'true';
  list.after(nav);

  function draw(move) {
    const url = new URL(location.href);
    const page = Math.min(total, Math.max(1, Number.parseInt(url.searchParams.get('page'), 10) || 1));
    const start = (page - 1) * size;
    items.forEach((item, index) => {
      if (index < start || index >= start + size) item.style.setProperty('display', 'none', 'important');
      else item.style.setProperty('display', ...displays[index]);
    });
    nav.replaceChildren();
    const link = (label, n, rel) => {
      const active = n === page;
      const disabled = n < 1 || n > total;
      const a = document.createElement(disabled ? 'span' : 'a');
      a.textContent = label;
      a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:40px;min-height:42px;padding:7px 10px;margin:0;border:1px solid currentColor;border-radius:8px;text-decoration:none;line-height:1.25;letter-spacing:normal;text-transform:none;font-size:14px;font-weight:600;color:inherit';
      if (disabled) {
        a.style.opacity = '.45';
        a.setAttribute('aria-disabled', 'true');
      } else {
        const target = new URL(location.href);
        if (n === 1) target.searchParams.delete('page');
        else target.searchParams.set('page', String(n));
        target.hash = '';
        a.href = target.pathname + target.search;
        if (rel) a.rel = rel;
        else a.setAttribute('aria-label', 'Page ' + n);
        if (active) {
          a.setAttribute('aria-current', 'page');
          a.style.boxShadow = 'inset 0 0 0 1px currentColor';
          a.style.background = 'color-mix(in srgb, currentColor 14%, transparent)';
        }
        a.addEventListener('click', event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          if (!active) history.pushState(null, '', a.href);
          draw(true);
        });
      }
      nav.append(a);
    };
    link('Previous', page - 1, 'prev');
    for (let n = 1; n <= total; n++) link(String(n), n);
    link('Next', page + 1, 'next');
    if (move) {
      const first = items[start];
      (first.matches('a') ? first : first.querySelector('a'))?.focus({ preventScroll: true });
      const top = list.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(0, top - 96), behavior: 'instant' });
    }
  }
  draw(false);
  window.addEventListener('popstate', () => draw(false));
})();
