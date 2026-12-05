import { useRef, useState } from 'react';
import type { Locale } from '../../content';
import {
  ALLOWED_TAGS,
  type Template,
  type TemplateDifficulty,
  type TemplateTag,
} from '../../templates/types';
import { templates } from '../../templates';
import { templateTagLabel } from '../../templates/tags';
import { TemplateCard } from './template-card';
import { TemplateDialog } from './template-dialog';

type TemplateGalleryProps = {
  locale: Locale;
  labels: any;
  ui: any;
};

const DIFFICULTIES: ('all' | TemplateDifficulty)[] = [
  'all',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function TemplateGallery({ locale, labels, ui }: TemplateGalleryProps) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'all' | TemplateDifficulty>('all');
  const [tag, setTag] = useState<'all' | TemplateTag>('all');
  const [open, setOpen] = useState<{ template: Template; mode: 'preview' | 'source' } | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const filtered = templates.filter((template) => {
    if (difficulty !== 'all' && template.difficulty !== difficulty) return false;
    if (tag !== 'all' && !template.tags.includes(tag)) return false;
    if (search) {
      const q = search.toLowerCase();
      const hay = `${template.name[locale]} ${template.description[locale]}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasFilters = search !== '' || difficulty !== 'all' || tag !== 'all';

  const clear = () => {
    setSearch('');
    setDifficulty('all');
    setTag('all');
  };

  const handleOpen = (template: Template, mode: 'preview' | 'source') => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen({ template, mode });
  };

  const difficultyText = (value: 'all' | TemplateDifficulty) => {
    if (value === 'all') return labels.templates.allDifficulties;
    if (value === 'Beginner') return ui.beginner;
    if (value === 'Intermediate') return ui.intermediate;
    return ui.advanced;
  };

  return (
    <section id="templates" className="template-section">
      <header>
        <p className="eyebrow">{labels.templates.eyebrow}</p>
        <h2>{labels.templates.title}</h2>
        <p>{labels.templates.intro}</p>
      </header>

      <div className="template-controls">
        <input
          type="search"
          aria-label={labels.templates.searchLabel}
          placeholder={labels.templates.searchPlaceholder}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="template-chips" role="group" aria-label={labels.templates.difficultyLabel}>
          {DIFFICULTIES.map((option) => (
            <button
              key={option}
              type="button"
              className="template-chip"
              aria-pressed={difficulty === option}
              onClick={() => setDifficulty(option)}
            >
              {difficultyText(option)}
            </button>
          ))}
        </div>

        <div className="template-chips" role="group" aria-label={labels.templates.tagLabel}>
          <button
            type="button"
            className="template-chip"
            aria-pressed={tag === 'all'}
            onClick={() => setTag('all')}
          >
            {labels.templates.allTags}
          </button>
          {ALLOWED_TAGS.map((allowed) => (
            <button
              key={allowed}
              type="button"
              className="template-chip"
              aria-pressed={tag === allowed}
              onClick={() => setTag(allowed)}
            >
              {templateTagLabel(allowed, locale)}
            </button>
          ))}
        </div>

        {hasFilters && (
          <button type="button" className="template-chip template-clear" onClick={clear}>
            {labels.templates.clear}
          </button>
        )}
      </div>

      <p className="template-count" aria-live="polite">
        {filtered.length === 1
          ? labels.templates.resultOne
          : labels.templates.resultMany.replace('{n}', String(filtered.length))}
      </p>

      {filtered.length > 0 ? (
        <div className="template-grid">
          {filtered.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              locale={locale}
              ui={ui}
              labels={labels}
              onOpen={handleOpen}
            />
          ))}
        </div>
      ) : (
        <div className="template-empty">
          <h3>{labels.templates.emptyTitle}</h3>
          <p>{labels.templates.emptyBody}</p>
          <button type="button" className="template-chip" onClick={clear}>
            {labels.templates.clear}
          </button>
        </div>
      )}

      <TemplateDialog
        template={open?.template ?? null}
        initialMode={open?.mode ?? 'preview'}
        locale={locale}
        labels={labels}
        ui={ui}
        onClose={() => setOpen(null)}
        triggerRef={triggerRef}
      />
    </section>
  );
}
