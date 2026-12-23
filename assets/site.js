(() => {
  const english = document.documentElement.lang === 'en';
  const header = document.querySelector('.site-header');

  // Account for the extra navigation row when the links wrap.
  function measureHeader() {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }
  measureHeader();
  if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  else window.addEventListener('resize', measureHeader);

  const topLink = document.createElement('a');
  topLink.className = 'back-top';
  topLink.href = '#top';
  topLink.textContent = '↑';
  topLink.title = english ? 'Back to top' : 'ページの先頭へ';
  topLink.setAttribute('aria-label', topLink.title);
  document.body.append(topLink);
  function toggleTopLink() {
    topLink.hidden = window.scrollY < 240;
  }
  toggleTopLink();
  window.addEventListener('scroll', toggleTopLink, { passive: true });

  const mail = document.querySelector('.link-list a[href^="mailto:"]');
  if (mail) {
    const address = mail.getAttribute('href').slice(7).split('?')[0];
    const copy = document.createElement('button');
    const label = english ? 'Copy email' : 'コピー';
    copy.type = 'button';
    copy.className = 'copy-email';
    copy.textContent = label;
    copy.setAttribute('aria-live', 'polite');
    let timer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address);
        copy.textContent = english ? 'Copied' : 'コピーしました';
        clearTimeout(timer);
        timer = setTimeout(() => { copy.textContent = label; }, 2000);
      } catch {
        window.prompt(english ? 'Copy the email address' : 'メールアドレスをコピーしてください', address);
      }
    });
    mail.after(copy);
  }

  // Only request headers for local PDFs without a size in the generated HTML.
  const sizes = new Map();
  async function showSize(link) {
    if (!sizes.has(link.href)) {
      sizes.set(link.href, fetch(link.href, { method: 'HEAD' })
        .then((response) => response.ok && Number(response.headers.get('Content-Length')))
        .catch(() => null));
    }
    const bytes = await sizes.get(link.href);
    if (!(bytes > 0)) return;
    const size = document.createElement('span');
    size.className = 'pdf-size';
    size.textContent = bytes >= 1000000
      ? Math.round(bytes / 10000) / 100 + ' MB'
      : Math.ceil(bytes / 1000) + ' KB';
    const pages = link.closest('li')?.querySelector('.pdf-pages');
    if (pages) pages.append(size);
    else {
      size.textContent = '(' + size.textContent + ')';
      link.after(size);
    }
  }

  const observer = 'IntersectionObserver' in window && new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      showSize(target);
    }
  });
  function watchPdfs(root) {
    for (const link of root.querySelectorAll('a[href$=".pdf" i]')) {
      if (link.origin !== location.origin || link.closest('li')?.querySelector('.pdf-size')) continue;
      if (observer) observer.observe(link);
      else showSize(link);
    }
  }
  watchPdfs(document);
  document.addEventListener('news-updated', (event) => watchPdfs(event.target));

  // Use corresponding sections and list entries rather than a percentage of two
  // different page heights. Restore the open tab and filters before measuring.
  const language = document.querySelector('.language-switch a');
  const news = document.querySelector('.news-window');
  const controls = document.querySelectorAll('.problem-search input, .problem-search select');
  const descriptions = document.querySelectorAll('details[data-description]');
  const key = 'homepage:language-switch';
  function markers() {
    const all = document.querySelectorAll('main > section, .activity-group, .handout-tabs, .problem-search, main li');
    return [...all].filter((el) => !el.closest('.news-window') && el.getClientRects().length);
  }

  language.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const positions = markers().map((el) => el.getBoundingClientRect().top - header.offsetHeight);
    const nearest = positions.reduce((best, y, i) => Math.abs(y) < Math.abs(positions[best]) ? i : best, 0);
    const state = {
      path: language.pathname,
      tab: document.querySelector('.handout-tab[aria-expanded="true"]')?.id,
      expanded: [...descriptions].filter((el) => el.open).map((el) => el.dataset.description),
      filters: Array.from(controls, (control) => control.value),
      news: news ? news.scrollTop / Math.max(1, news.scrollHeight - news.clientHeight) : 0,
      index: nearest,
      offset: positions[nearest],
      y: window.scrollY,
      bottom: window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1,
    };
    try {
      sessionStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Navigation must still work when the browser blocks session storage.
      const section = markers()[nearest]?.closest('section[id]');
      language.hash = section?.id || '';
    }
  });

  function restorePosition() {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch {
      return;
    }
    if (!state || state.path !== location.pathname) return;
    const tab = document.getElementById(state.tab);
    if (tab?.matches('.handout-tab[aria-expanded="false"]')) tab.click();
    controls.forEach((control, i) => {
      control.value = state.filters[i];
      control.dispatchEvent(new Event(control.matches('input') ? 'input' : 'change'));
    });
    descriptions.forEach((el) => {
      el.open = state.expanded?.includes(el.dataset.description) ?? false;
    });
    if (news) news.scrollTop = state.news * (news.scrollHeight - news.clientHeight);
    if (!state.y) return;
    const marker = markers()[state.index];
    let top = state.y;
    if (state.bottom) top = document.documentElement.scrollHeight;
    else if (marker) top = window.scrollY + marker.getBoundingClientRect().top - header.offsetHeight - state.offset;
    window.scrollTo({ top, behavior: 'instant' });
    toggleTopLink();
  }
  restorePosition();
})();
