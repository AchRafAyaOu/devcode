import { useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject, type SyntheticEvent } from 'react';
import { X } from 'lucide-react';
import type { Locale } from '../../content';
import type { Template, TemplateDifficulty } from '../../templates/types';
import { buildPreviewDocument } from '../../lib/templates-srcdoc';
import { TemplateCodeViewer } from './template-code-viewer';

type TemplateDialogProps = {
  template: Template | null;
  initialMode: 'preview' | 'source';
  locale: Locale;
  labels: any;
  ui: any;
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;
};

function difficultyLabel(difficulty: TemplateDifficulty, ui: any): string {
  if (difficulty === 'Beginner') return ui.beginner;
  if (difficulty === 'Intermediate') return ui.intermediate;
  return ui.advanced;
}

export function TemplateDialog({
  template,
  initialMode,
  locale,
  labels,
  ui,
  onClose,
  triggerRef,
}: TemplateDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const previousOverflow = useRef('');
  const [activeFile, setActiveFile] = useState(template?.entry ?? '');
  const [mobileView, setMobileView] = useState<'preview' | 'source'>(initialMode);
  const [previewReady, setPreviewReady] = useState(false);

  const previewDoc = useMemo(
    () => (template ? buildPreviewDocument(template) : ''),
    [template],
  );

  // Reset the per-template UI whenever the dialog opens for a different template.
  useEffect(() => {
    setActiveFile(template?.entry ?? '');
    setMobileView(initialMode);
    setPreviewReady(false);
  }, [template, initialMode]);

  // Open and close the native dialog in response to the selected template.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (template) {
      if (!dialog.open) {
        previousOverflow.current = document.body.style.overflow;
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
      dialog.focus();
    } else if (dialog.open) {
      dialog.close();
      // The native close event also does this, but restoring here keeps the
      // page usable even if the event is queued after this effect.
      document.body.style.overflow = previousOverflow.current;
      triggerRef.current?.focus();
    }
  }, [template, triggerRef]);

  // Native close restores focus and scroll. Every intentional close already
  // calls onClose, so a stale close event must not clear a newly opened dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (dialog.open) return;
      document.body.style.overflow = previousOverflow.current;
      triggerRef.current?.focus();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [triggerRef]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = previousOverflow.current;
    };
  }, []);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  const handleDialogClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) onClose();
  };

  const fileCount = template?.files.length ?? 0;
  const filesLabel =
    fileCount === 1
      ? labels.templates.fileCountOne
      : labels.templates.fileCountMany.replace('{n}', String(fileCount));

  return (
    <dialog
      ref={dialogRef}
      className="template-dialog"
      tabIndex={-1}
      data-mobile-view={mobileView}
      aria-labelledby="template-dialog-title"
      onCancel={handleCancel}
      onClick={handleDialogClick}
    >
      {template && (
        <>
          <header className="template-dialog-header">
            <div>
              <p className="eyebrow">{labels.templates.eyebrow}</p>
              <h2 id="template-dialog-title">{template.name[locale]}</h2>
              <div className="template-meta">
                <span className="badge">{difficultyLabel(template.difficulty, ui)}</span>
                <span className="badge">
                  {template.minutes} {ui.minutes}
                </span>
                <span className="badge">{filesLabel}</span>
              </div>
            </div>
            <button
              type="button"
              className="template-close"
              aria-label={labels.templates.close}
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </header>

          <div className="template-segmented" role="group" aria-label={labels.templates.previewTab}>
            <button
              type="button"
              aria-pressed={mobileView === 'preview'}
              onClick={() => setMobileView('preview')}
            >
              {labels.templates.previewTab}
            </button>
            <button
              type="button"
              aria-pressed={mobileView === 'source'}
              onClick={() => setMobileView('source')}
            >
              {labels.templates.codeTab}
            </button>
          </div>

          <div className="template-dialog-split">
            <div className="template-preview-pane" data-ready={previewReady}>
              <iframe
                title={`${labels.templates.previewTab}: ${template.name[locale]}`}
                sandbox="allow-scripts allow-forms"
                referrerPolicy="no-referrer"
                loading="lazy"
                srcDoc={previewDoc}
                onLoad={() => setPreviewReady(true)}
              />
            </div>
            <div className="template-code-pane">
              <TemplateCodeViewer
                files={template.files}
                activeFile={activeFile}
                onChangeActive={setActiveFile}
                labels={labels}
              />
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
