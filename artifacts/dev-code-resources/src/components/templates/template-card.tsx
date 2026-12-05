import type { Locale } from '../../content';
import type { Template, TemplateDifficulty } from '../../templates/types';
import { templateTagLabel } from '../../templates/tags';

type TemplateCardProps = {
  template: Template;
  locale: Locale;
  ui: any;
  labels: any;
  onOpen: (template: Template, mode: 'preview' | 'source') => void;
};

function difficultyLabel(difficulty: TemplateDifficulty, ui: any): string {
  if (difficulty === 'Beginner') return ui.beginner;
  if (difficulty === 'Intermediate') return ui.intermediate;
  return ui.advanced;
}

export function TemplateCard({ template, locale, ui, labels, onOpen }: TemplateCardProps) {
  return (
    <article className="template-card" data-testid={`card-template-${template.id}`}>
      <div className="template-poster" data-tone={template.tone} aria-hidden="true">
        {template.files.map((file) => (
          <span key={file.name} className="template-poster-badge">
            {file.language.toUpperCase()}
          </span>
        ))}
      </div>
      <div className="template-card-body">
        <h3>{template.name[locale]}</h3>
        <p>{template.description[locale]}</p>
        <div className="template-meta">
          <span className="badge">{difficultyLabel(template.difficulty, ui)}</span>
          <span className="badge">
            {template.minutes} {ui.minutes}
          </span>
        </div>
        <div className="template-tags">
          {template.tags.map((tag) => (
            <span key={tag} className="template-tag">
              {templateTagLabel(tag, locale)}
            </span>
          ))}
        </div>
        <div className="template-actions">
          <button
            type="button"
            className="btn btn-primary"
            data-testid={`button-preview-${template.id}`}
            onClick={() => onOpen(template, 'preview')}
          >
            {labels.templates.preview}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            data-testid={`button-source-${template.id}`}
            onClick={() => onOpen(template, 'source')}
          >
            {labels.templates.viewSource}
          </button>
        </div>
      </div>
    </article>
  );
}
