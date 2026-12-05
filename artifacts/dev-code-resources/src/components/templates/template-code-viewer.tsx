import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { TemplateFile } from '../../templates/types';
import { tokenizeCode } from '../../refinements';

type TemplateCodeViewerProps = {
  files: TemplateFile[];
  activeFile: string;
  onChangeActive: (name: string) => void;
  labels: any;
};

const SYNTAX_CLASS: Record<string, string> = {
  plain: 'syntax-plain',
  tag: 'syntax-tag',
  keyword: 'syntax-keyword',
  string: 'syntax-string',
  comment: 'syntax-comment',
  value: 'syntax-value',
};

export function TemplateCodeViewer({ files, activeFile, onChangeActive, labels }: TemplateCodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const active = files.find((file) => file.name === activeFile) ?? files[0];
  const source = active?.source ?? '';
  const tokens = source ? tokenizeCode(source) : [];

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
    } catch {
      const area = document.createElement('textarea');
      area.value = source;
      area.dir = 'ltr';
      document.body.append(area);
      area.select();
      try {
        document.execCommand('copy');
      } catch {
        // The clipboard is unavailable; the fallback already selected the text.
      }
      area.remove();
    }

    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (event.key === 'ArrowRight') next = (index + 1) % files.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + files.length) % files.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = files.length - 1;

    if (next < 0) return;
    event.preventDefault();

    const name = files[next].name;
    onChangeActive(name);
    tabRefs.current[name]?.focus();
  };

  if (!active) return null;

  return (
    <>
      <div className="template-tabs" role="tablist" aria-label={labels.templates.codeTab}>
        {files.map((file, index) => {
          const selected = file.name === active.name;
          return (
            <button
              key={file.name}
              ref={(node) => {
                tabRefs.current[file.name] = node;
              }}
              type="button"
              role="tab"
              id={`template-tab-${file.name}`}
              aria-selected={selected}
              aria-controls={`template-panel-${file.name}`}
              tabIndex={selected ? 0 : -1}
              className="template-tab"
              onClick={() => onChangeActive(file.name)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
            >
              {file.name}
            </button>
          );
        })}
      </div>

      <div
        className="template-code-body"
        role="tabpanel"
        id={`template-panel-${active.name}`}
        aria-labelledby={`template-tab-${active.name}`}
      >
        <div className="template-code-header">
          <span>{active.name}</span>
          <button
            type="button"
            className="template-copy"
            aria-label={`${labels.templates.copy} ${active.name}`}
            onClick={copy}
          >
            {copied ? labels.templates.copied : labels.templates.copy}
          </button>
          <span className="template-copy-status" role="status" aria-live="polite">
            {copied ? labels.templates.copied : ''}
          </span>
        </div>

        <pre dir="ltr" tabIndex={0} aria-label={`Source code: ${active.name}`}>
          <code>
            {tokens.map((part, index) => (
              <span key={index} className={SYNTAX_CLASS[part.kind] ?? 'syntax-plain'}>
                {part.text}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </>
  );
}
