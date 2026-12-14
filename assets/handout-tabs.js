document.querySelectorAll('[data-handout-tabs]').forEach((root) => {
  const categories = Array.from(root.querySelectorAll('.handout-category'));
  if (!categories.length) return;

  const tabs = document.createElement('div');
  tabs.className = 'handout-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', root.dataset.categoryLabel);

  const entries = categories.map((details) => {
    const summary = details.querySelector('summary');
    const panel = details.querySelector('.handout-panel');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'handout-tab';
    button.id = summary.id + '-button';
    button.textContent = summary.textContent;
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-expanded', 'false');
    panel.setAttribute('aria-labelledby', button.id);
    details.open = false;
    summary.hidden = true;
    tabs.append(button);
    return { details, button };
  });

  entries.forEach((entry, index) => {
    entry.button.addEventListener('click', () => {
      const open = !entry.details.open;
      entries.forEach((other) => {
        const selected = other === entry && open;
        other.details.open = selected;
        other.button.setAttribute('aria-expanded', String(selected));
      });
    });
    entry.button.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % entries.length;
      else if (event.key === 'ArrowLeft') next = (index + entries.length - 1) % entries.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = entries.length - 1;
      else return;
      event.preventDefault();
      entries[next].button.focus();
    });
  });

  root.insertBefore(tabs, categories[0]);
  root.classList.add('is-enhanced');
});

// Count distinct problems, even if several PDFs cover the same number.
document.querySelectorAll('.problem-search').forEach((search) => {
  const input = search.querySelector('input');
  const difficulty = search.querySelector('#peskin-difficulty');
  const order = search.querySelector('#peskin-order');
  const status = search.querySelector('[role="status"]');
  const panel = search.closest('.handout-panel');
  const list = panel.querySelector('.pdf-list');
  if (!list) return;
  const problems = Array.from(panel.querySelectorAll('.pdf-name'), (title) => {
    const item = title.closest('li');
    const number = title.textContent.normalize('NFKC').match(/\d+\.\d+/)?.[0]
      || item.querySelector('a[href$=".pdf" i]')?.pathname.match(/PeskinP(\d+\.\d+)/i)?.[1];
    return { item, number };
  });
  const total = new Set(problems.map((p) => p.number).filter(Boolean)).size;

  // Compare chapter and exercise numerically, so 15.10 follows 15.9.
  const numbers = new Intl.Collator('en', { numeric: true });

  function sortProblems() {
    problems.sort((a, b) => {
      if (order.value === 'newest') {
        const byDate = (b.item.dataset.youtubeDate || '').localeCompare(a.item.dataset.youtubeDate || '');
        if (byDate) return byDate;
      }
      if (!a.number || !b.number) return Number(!!b.number) - Number(!!a.number);
      return numbers.compare(a.number, b.number);
    });
    list.append(...problems.map((problem) => problem.item));
  }

  function update() {
    const query = input.value.normalize('NFKC').trim()
      .replace(/^(?:第|chapter|problem)\s*/i, '').replace(/\s*章$|\.$/, '');
    const matches = new Set();
    for (const { item, number } of problems) {
      const matchesNumber = !query || number === query || number?.startsWith(query + '.');
      const matchesLevel = !difficulty.value || item.dataset.difficulty === difficulty.value;
      item.hidden = !matchesNumber || !matchesLevel;
      if (!item.hidden && number) matches.add(number);
    }

    const filtered = query || difficulty.value;
    if (document.documentElement.lang === 'en') {
      const solved = `${total} problem${total === 1 ? '' : 's'} solved`;
      status.textContent = filtered ? `${matches.size} shown (${solved})` : solved;
    } else {
      status.textContent = filtered ? `解説済み ${total} 問中 ${matches.size} 問を表示` : `解説済み ${total} 問`;
    }
  }

  input.addEventListener('input', update);
  difficulty.addEventListener('change', update);
  order.addEventListener('change', sortProblems);
  sortProblems();
  update();
  search.hidden = false;
});
