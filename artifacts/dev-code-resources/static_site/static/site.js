(() => {
  const root = document.documentElement;
  const locale = root.lang || 'en';
  const basePath = root.dataset.basePath || '';
  const readList = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };
  const writeList = (key, value) => localStorage.setItem(key, JSON.stringify(value));

  const applyTheme = (theme) => {
    root.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('dcr-theme', theme);
  };
  applyTheme(localStorage.getItem('dcr-theme') || 'light');
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    applyTheme(root.classList.contains('dark') ? 'light' : 'dark');
  });

  document.querySelector('[data-language-switch]')?.addEventListener('change', (event) => {
    localStorage.setItem('dcr-locale', event.currentTarget.value.includes('/fr/') ? 'fr' : event.currentTarget.value.includes('/ar/') ? 'ar' : 'en');
    window.location.href = event.currentTarget.value;
  });

  const mobileToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  mobileToggle?.addEventListener('click', () => {
    const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
    mobileToggle.setAttribute('aria-expanded', String(open));
    if (mobileNav) mobileNav.hidden = !open;
  });

  let favorites = readList('dcr-favorites');
  let completed = readList('dcr-completed');
  const paintProgress = () => {
    document.querySelectorAll('[data-favorite]').forEach((button) => {
      const saved = favorites.includes(button.dataset.favorite);
      button.setAttribute('aria-pressed', String(saved));
      if (button.classList.contains('bookmark-button')) {
        button.textContent = saved ? '★' : '☆';
        button.setAttribute('aria-label', `${saved ? button.dataset.savedLabel : button.dataset.saveLabel}: ${button.dataset.lessonTitle}`);
      }
      else button.textContent = saved ? (button.dataset.savedLabel || 'Saved') : (button.dataset.saveLabel || 'Save lesson');
    });
    document.querySelectorAll('[data-complete]').forEach((button) => {
      const done = completed.includes(button.dataset.complete);
      button.setAttribute('aria-pressed', String(done));
      button.textContent = done ? (button.dataset.completedLabel || 'Completed') : (button.dataset.completeLabel || 'Mark as complete');
    });
    document.querySelectorAll('[data-completed-badge]').forEach((badge) => {
      badge.hidden = !completed.includes(badge.dataset.completedBadge);
    });
    document.querySelectorAll('[data-completed-count]').forEach((count) => { count.textContent = String(completed.length); });
    document.querySelectorAll('[data-favorite-count]').forEach((count) => { count.textContent = String(favorites.length); });
  };
  document.querySelectorAll('[data-favorite]').forEach((button) => {
    button.addEventListener('click', () => {
      const slug = button.dataset.favorite;
      favorites = favorites.includes(slug) ? favorites.filter((item) => item !== slug) : [...favorites, slug];
      writeList('dcr-favorites', favorites);
      paintProgress();
    });
  });
  document.querySelectorAll('[data-complete]').forEach((button) => {
    button.addEventListener('click', () => {
      const slug = button.dataset.complete;
      completed = completed.includes(slug) ? completed.filter((item) => item !== slug) : [...completed, slug];
      writeList('dcr-completed', completed);
      paintProgress();
    });
  });
  paintProgress();

  document.querySelectorAll('[data-copy-code]').forEach((button) => {
    button.addEventListener('click', async () => {
      const code = button.closest('.code-box')?.querySelector('pre code')?.textContent || '';
      const original = button.textContent;
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        const area = document.createElement('textarea');
        area.value = code;
        area.dir = 'ltr';
        document.body.append(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      button.textContent = button.dataset.copiedLabel || 'Copied';
      window.setTimeout(() => { button.textContent = original; }, 1500);
    });
  });

  const cardSearch = document.querySelector('[data-filter-search]');
  const categoryFilter = document.querySelector('[data-filter-category]');
  const levelFilter = document.querySelector('[data-filter-level]');
  const tagButtons = [...document.querySelectorAll('[data-filter-tag]')];
  const cards = [...document.querySelectorAll('[data-lesson-card]')];
  const clearButton = document.querySelector('[data-clear-filters]');
  const emptyState = document.querySelector('[data-empty-state]');
  const resultCount = document.querySelector('[data-result-count]');
  const selectedTags = new Set();
  if (cardSearch) {
    cardSearch.value = new URLSearchParams(window.location.search).get('q') || '';
    const updateCards = () => {
      const query = cardSearch.value.trim().toLocaleLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const haystack = (card.dataset.search || '').toLocaleLowerCase();
        const tags = [...card.querySelectorAll('.tag')].map((tag) => tag.textContent);
        const matches = haystack.includes(query)
          && (!categoryFilter?.value || card.dataset.category === categoryFilter.value)
          && (!levelFilter?.value || card.dataset.level === levelFilter.value)
          && ([...selectedTags].length === 0 || [...selectedTags].some((tag) => tags.includes(tag)));
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      if (resultCount) resultCount.textContent = String(visible);
      if (emptyState) emptyState.hidden = visible > 0;
      if (clearButton) clearButton.hidden = !query && !categoryFilter?.value && !levelFilter?.value && selectedTags.size === 0;
    };
    cardSearch.addEventListener('input', updateCards);
    categoryFilter?.addEventListener('change', updateCards);
    levelFilter?.addEventListener('change', updateCards);
    tagButtons.forEach((button) => button.addEventListener('click', () => {
      const tag = button.dataset.filterTag;
      if (selectedTags.has(tag)) selectedTags.delete(tag);
      else selectedTags.add(tag);
      button.setAttribute('aria-pressed', String(selectedTags.has(tag)));
      updateCards();
    }));
    clearButton?.addEventListener('click', () => {
      cardSearch.value = '';
      if (categoryFilter) categoryFilter.value = '';
      if (levelFilter) levelFilter.value = '';
      selectedTags.clear();
      tagButtons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
      updateCards();
    });
    updateCards();
  }

  const searchInput = document.querySelector('[data-search-page-input]');
  const searchResults = document.querySelector('[data-search-page-results]');
  if (searchInput && searchResults) {
    const count = document.querySelector('[data-search-result-count]');
    const queryFromUrl = new URLSearchParams(window.location.search).get('q') || '';
    searchInput.value = queryFromUrl;
    fetch(`${basePath}/search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then((index) => {
        const items = index[locale] || [];
        const renderResults = () => {
          const query = searchInput.value.trim().toLocaleLowerCase();
          const matched = query
            ? items.filter((item) => `${item.title} ${item.objective} ${item.categoryLabel} ${item.tags.join(' ')}`.toLocaleLowerCase().includes(query))
            : items;
          searchResults.replaceChildren();
          if (count) count.textContent = String(matched.length);
          for (const item of matched) {
            const link = document.createElement('a');
            link.className = 'search-result';
            link.href = item.url;
            const title = document.createElement('strong');
            title.textContent = item.title;
            const detail = document.createElement('span');
            detail.textContent = `${item.categoryLabel} · ${item.objective}`;
            link.append(title, detail);
            searchResults.append(link);
          }
        };
        searchInput.addEventListener('input', renderResults);
        renderResults();
      })
      .catch(() => {
        searchResults.textContent = 'Search is unavailable until the generated index is rebuilt.';
      });
  }

  const feedbackForm = document.querySelector('[data-feedback-form]');
  feedbackForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(feedbackForm).entries());
    const entries = readList('dcr-feedback');
    entries.push({ ...values, createdAt: new Date().toISOString() });
    writeList('dcr-feedback', entries);
    feedbackForm.reset();
    const status = feedbackForm.querySelector('[data-feedback-status]');
    if (status) status.hidden = false;
  });
})();
