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

  // --- Ready-made Templates controller (progressive enhancement) ---
  (function () {
    const section = document.querySelector('#templates');
    if (!section) return;

    const dataEl = document.getElementById('template-data');
    const tagsEl = document.getElementById('template-tag-labels');
    let templates = [];
    let parsed = false;

    const searchInput = section.querySelector('[data-template-search]');
    const clearButton = section.querySelector('[data-template-clear]');
    const countEl = section.querySelector('[data-template-count]');
    const grid = section.querySelector('[data-template-grid]');
    const emptyState = section.querySelector('[data-template-empty]');
    const cards = [...section.querySelectorAll('[data-template-card]')];
    const resultOne = countEl?.dataset.templateResultOne || '1 template';
    const resultMany = countEl?.dataset.templateResultMany || '{n} templates';

    const dialog = section.querySelector('[data-template-dialog]');
    const dialogTitle = dialog?.querySelector('[data-template-dialog-title]');
    const dialogDifficulty = dialog?.querySelector('[data-template-dialog-difficulty]');
    const dialogMinutes = dialog?.querySelector('[data-template-dialog-minutes]');
    const dialogFiles = dialog?.querySelector('[data-template-dialog-files]');
    const dialogSummary = dialog?.querySelector('#template-dialog-summary');
    const closeButton = dialog?.querySelector('[data-template-close]');
    const previewButton = dialog?.querySelector('[data-template-view="preview"]');
    const sourceButton = dialog?.querySelector('[data-template-view="source"]');
    const split = dialog?.querySelector('[data-mobile-view]');
    const previewPane = dialog?.querySelector('.template-preview-pane');
    const tabList = dialog?.querySelector('.template-tabs');
    const codeFile = dialog?.querySelector('[data-template-dialog-file]');
    const codeEl = dialog?.querySelector('[data-template-code]');
    const copyButton = dialog?.querySelector('[data-template-copy]');
    const copyStatus = dialog?.querySelector('.template-copy-status');
    const copyLabel = copyButton?.textContent || 'Copy';
    const copiedLabel = copyButton?.dataset.templateCopied || 'Copied';

    let activeDialogTemplate = null;
    let activeFile = '';
    let trigger = null;
    let previousOverflow = '';

    function parseData() {
      if (parsed) return;
      parsed = true;
      try {
        templates = JSON.parse(dataEl?.textContent || '[]');
      } catch {
        templates = [];
      }
    }

    function difficultyLabel(value) {
      const chip = section.querySelector(`[data-template-difficulty="${value}"]`);
      return chip ? chip.textContent : value;
    }

    function fileCountLabel(count) {
      const one = dialog?.dataset.templateFileCountOne || '1 file';
      const many = dialog?.dataset.templateFileCountMany || '{n} files';
      return count === 1 ? one : many.replace('{n}', String(count));
    }

    function updateCards() {
      let query = '';
      let difficulty = 'all';
      let tag = 'all';
      if (searchInput) query = searchInput.value.trim().toLocaleLowerCase();
      const difficultyActive = section.querySelector('[data-template-difficulty][aria-pressed="true"]');
      if (difficultyActive) difficulty = difficultyActive.dataset.templateDifficulty;
      const tagActive = section.querySelector('[data-template-tag][aria-pressed="true"]');
      if (tagActive) tag = tagActive.dataset.templateTag;

      let visible = 0;
      cards.forEach((card) => {
        const haystack = (card.dataset.templateSearch || '').toLocaleLowerCase();
        const difficultyMatch = difficulty === 'all' || card.dataset.templateDifficulty === difficulty;
        const cardTags = (card.dataset.templateTags || '').split(/\s+/);
        const tagMatch = tag === 'all' || cardTags.includes(tag);
        const matches = haystack.includes(query) && difficultyMatch && tagMatch;
        card.hidden = !matches;
        if (matches) visible += 1;
      });

      if (countEl) {
        countEl.textContent = visible === 1
          ? resultOne
          : resultMany.replace('{n}', String(visible));
      }
      if (grid) grid.hidden = visible === 0;
      if (emptyState) emptyState.hidden = visible > 0;
      const hasFilters = query !== '' || difficulty !== 'all' || tag !== 'all';
      if (clearButton) clearButton.hidden = !hasFilters;
    }

    function pressChip(group, value) {
      const key = group.slice(5).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
      section.querySelectorAll(`[${group}]`).forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset[key] === value));
      });
      updateCards();
    }

    if (searchInput) {
      searchInput.addEventListener('input', updateCards);
    }
    section.querySelectorAll('[data-template-difficulty]').forEach((button) => {
      button.addEventListener('click', () => pressChip('data-template-difficulty', button.dataset.templateDifficulty));
    });
    section.querySelectorAll('[data-template-tag]').forEach((button) => {
      button.addEventListener('click', () => pressChip('data-template-tag', button.dataset.templateTag));
    });
    clearButton?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      pressChip('data-template-difficulty', 'all');
      pressChip('data-template-tag', 'all');
    });
    updateCards();

    function setView(mode) {
      if (!split) return;
      split.setAttribute('data-mobile-view', mode);
      if (previewButton) previewButton.setAttribute('aria-pressed', String(mode === 'preview'));
      if (sourceButton) sourceButton.setAttribute('aria-pressed', String(mode === 'source'));
      previewButton?.setAttribute('tabindex', mode === 'preview' ? '0' : '-1');
      sourceButton?.setAttribute('tabindex', mode === 'source' ? '0' : '-1');
    }

    function renderTabs(files) {
      if (!tabList) return;
      tabList.replaceChildren();
      files.forEach((file, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'tab');
        button.id = `template-tab-${file.name}`;
        button.setAttribute('aria-controls', `template-panel-${file.name}`);
        const selected = file.name === activeFile;
        button.setAttribute('aria-selected', String(selected));
        button.setAttribute('tabindex', selected ? '0' : '-1');
        button.className = 'template-tab';
        button.textContent = file.name;
        button.addEventListener('click', () => setActiveFile(file.name));
        button.addEventListener('keydown', (event) => {
          const next = (() => {
            if (event.key === 'ArrowRight') return (index + 1) % files.length;
            if (event.key === 'ArrowLeft') return (index - 1 + files.length) % files.length;
            if (event.key === 'Home') return 0;
            if (event.key === 'End') return files.length - 1;
            return -1;
          })();
          if (next < 0) return;
          event.preventDefault();
          setActiveFile(files[next].name);
          tabList.querySelector(`#template-tab-${files[next].name}`)?.focus();
        });
        tabList.append(button);
      });
    }

    // Tiny JS tokenizer mirroring src/refinements.ts tokenizeCode().
    // Produces { text, kind }[] with kinds: plain, comment, string, tag, value, keyword.
    function tokenizeCode(source) {
      var pattern = /(<!--[\s\S]*?-->|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][^>]*>|#[\da-fA-F]{3,8}\b|\b(?:const|let|var|function|return|if|else|new|true|false|null|undefined|async|await|export|default|class|extends|for|of|in|while|import|from|throw|try|catch)\b|\b\d+(?:\.\d+)?\b)/g;
      var out = [];
      var cursor = 0;
      var match;
      pattern.lastIndex = 0;
      while ((match = pattern.exec(source)) !== null) {
        var token = match[0];
        var start = match.index;
        if (start > cursor) out.push({ text: source.slice(cursor, start), kind: 'plain' });
        var kind = 'keyword';
        if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('<!--')) kind = 'comment';
        else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) kind = 'string';
        else if (token.startsWith('<')) kind = 'tag';
        else if (token.startsWith('#') || /^\d/.test(token)) kind = 'value';
        out.push({ text: token, kind: kind });
        cursor = start + token.length;
      }
      if (cursor < source.length) out.push({ text: source.slice(cursor), kind: 'plain' });
      return out;
    }

    function renderSource(source) {
      if (!codeEl) return;
      codeEl.textContent = '';
      var tokens = tokenizeCode(source);
      var frag = document.createDocumentFragment();
      tokens.forEach(function (t) {
        var span = document.createElement('span');
        span.className = 'syntax-' + t.kind;
        span.textContent = t.text;
        frag.appendChild(span);
      });
      codeEl.appendChild(frag);
    }

    function setActiveFile(name) {
      activeFile = name;
      if (!dialog) return;
      const file = activeDialogTemplate?.files.find((f) => f.name === name);
      const source = file?.source ?? '';
      if (codeFile) codeFile.textContent = name;
      if (codeEl) renderSource(source);
      const panel = dialog.querySelector('[role="tabpanel"]');
      if (panel) {
        panel.setAttribute('id', `template-panel-${name}`);
        panel.setAttribute('aria-labelledby', `template-tab-${name}`);
      }
      renderTabs(activeDialogTemplate?.files ?? []);
      dialog?.querySelectorAll('[role="tab"]').forEach((tab) => {
        if (tab.id === `template-tab-${name}`) tab.focus();
      });
    }

    function copySource() {
      const source = codeEl?.textContent ?? '';
      const originalButton = copyButton?.textContent;
      const originalStatus = copyStatus?.textContent;
      try {
        if (navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(source);
        } else {
          const area = document.createElement('textarea');
          area.value = source;
          area.dir = 'ltr';
          document.body.append(area);
          area.select();
          try { document.execCommand('copy'); } catch { /* clipboard unavailable */ }
          area.remove();
        }
      } catch { /* clipboard unavailable */ }
      if (copyButton) copyButton.textContent = copiedLabel;
      if (copyStatus) copyStatus.textContent = copiedLabel;
      window.setTimeout(() => {
        if (copyButton) copyButton.textContent = originalButton;
        if (copyStatus) copyStatus.textContent = originalStatus;
      }, 1500);
    }

    copyButton?.addEventListener('click', copySource);

    // JS mirror of src/lib/templates-srcdoc.ts (buildPreviewDocument).
    function buildPreviewDocument(template) {
      const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none';">`;
      const entry = template.files.find((file) => file.name === template.entry);
      if (!entry) throw new Error(`Template ${template.id}: entry file missing`);
      let html = entry.source;

      if (!/<html\b/i.test(html)) {
        html = `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"></head><body>${html}</body></html>`;
      }
      if (/<head\b[^>]*>/i.test(html)) {
        html = html.replace(/<head\b[^>]*>/i, (tag) => `${tag}\n  ${CSP}`);
      } else {
        html = html.replace(/<html\b[^>]*>/i, (tag) => `${tag}\n<head>${CSP}</head>`);
      }

      function attribute(tag, name) {
        const match = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
        if (!match) return null;
        return match[1] ?? match[2] ?? match[3] ?? null;
      }
      function hasBooleanAttribute(tag, name) {
        return new RegExp(`(?:^|\\s)${name}(?=\\s|/?>)`, 'i').test(tag);
      }
      function isFile(value, name) {
        if (!value) return false;
        const clean = value.split(/[?#]/)[0].replace(/^\.\//, '');
        return clean === name;
      }
      function escapeAttribute(value) {
        return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      }
      function preservedScriptAttributes(openingTag) {
        const attrs = [];
        for (const name of ['type', 'defer', 'async', 'nomodule']) {
          const value = attribute(openingTag, name);
          if (value !== null) {
            attrs.push(`${name}="${escapeAttribute(value)}"`);
          } else if (hasBooleanAttribute(openingTag, name)) {
            attrs.push(name);
          }
        }
        return attrs.length ? ` ${attrs.join(' ')}` : '';
      }

      for (const file of template.files) {
        if (file.name === template.entry) continue;
        if (file.language === 'css') {
          const css = file.source.replace(/<\/style/gi, '<\\/style');
          html = html.replace(/<link\b[^>]*>/gi, (tag) => {
            const href = attribute(tag, 'href');
            return isFile(href, file.name)
              ? `<style data-file="${escapeAttribute(file.name)}">${css}</style>`
              : tag;
          });
        }
        if (file.language === 'js') {
          const js = file.source.replace(/<\/script/gi, '<\\/script');
          html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) => {
            const openingEnd = tag.indexOf('>');
            const openingTag = tag.slice(0, openingEnd + 1);
            const src = attribute(openingTag, 'src');
            if (!isFile(src, file.name)) return tag;
            const attrs = preservedScriptAttributes(openingTag);
            return `<script data-file="${escapeAttribute(file.name)}"${attrs}>${js}</script>`;
          });
        }
      }
      return html;
    }

    function ensurePreviewMounted() {
      if (!activeDialogTemplate || !previewPane) return;
      if (previewPane.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.title = `Preview: ${activeDialogTemplate.name[locale]}`;
      iframe.sandbox = 'allow-scripts allow-forms';
      iframe.referrerPolicy = 'no-referrer';
      iframe.loading = 'lazy';
      iframe.srcdoc = buildPreviewDocument(activeDialogTemplate);
      previewPane.append(iframe);
    }

    function openDialog(template, mode) {
      parseData();
      activeDialogTemplate = template;
      activeFile = template.entry;
      setView(mode);

      if (dialogTitle) dialogTitle.textContent = template.name[locale];
      if (dialogDifficulty) dialogDifficulty.textContent = difficultyLabel(template.difficulty);
      if (dialogMinutes) dialogMinutes.textContent = `${template.minutes} ${dialog?.dataset.templateMinutesLabel || 'min'}`;
      if (dialogFiles) dialogFiles.textContent = fileCountLabel(template.files.length);
      if (dialogSummary) dialogSummary.textContent = template.description[locale];

      if (previewPane) previewPane.replaceChildren();
      if (mode === 'preview' && previewPane) ensurePreviewMounted();

      setActiveFile(template.entry);

      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      dialog?.showModal();
      dialog?.focus();
    }

    function closeDialog() {
      if (!dialog) return;
      dialog.close();
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
      trigger = null;
      if (previewPane) previewPane.replaceChildren();
      setView('preview');
    }

    closeButton?.addEventListener('click', closeDialog);
    dialog?.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeDialog();
    });
    dialog?.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog();
    });

    cards.forEach((card) => {
      card.querySelectorAll('[data-template-preview], [data-template-source]').forEach((button) => {
        button.addEventListener('click', () => {
          parseData();
          trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          const template = templates.find((t) => t.id === card.dataset.templateId);
          if (!template) return;
          openDialog(template, button.hasAttribute('data-template-source') ? 'source' : 'preview');
        });
      });
    });
    previewButton?.addEventListener('click', () => {
      setView('preview');
      ensurePreviewMounted();
    });
    sourceButton?.addEventListener('click', () => setView('source'));
  })();
})();

// Scroll-to-top controller
(() => {
  const btn = document.getElementById('scroll-to-top');
  if (!btn) return;
  const update = () => {
    const visible = window.scrollY > 300;
    btn.classList.toggle('is-visible', visible);
    btn.setAttribute('aria-hidden', String(!visible));
    btn.setAttribute('tabindex', visible ? '0' : '-1');
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
  btn.addEventListener('click', () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
})();
