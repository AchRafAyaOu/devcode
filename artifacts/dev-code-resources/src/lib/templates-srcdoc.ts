import type { Template } from '../templates/types';

const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none';">`;

function attribute(tag: string, name: string): string | null {
  const match = tag.match(
    new RegExp(
      `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      'i',
    ),
  );
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? null;
}

function hasBooleanAttribute(tag: string, name: string): boolean {
  return new RegExp(`(?:^|\\s)${name}(?=\\s|/?>)`, 'i').test(tag);
}

function isFile(value: string | null, name: string): boolean {
  if (!value) return false;
  const clean = value.split(/[?#]/)[0].replace(/^\.\//, '');
  return clean === name;
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function preservedScriptAttributes(openingTag: string): string {
  const attrs: string[] = [];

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

export function buildPreviewDocument(template: Template): string {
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
      html = html.replace(
        /<script\b[^>]*>[\s\S]*?<\/script>/gi,
        (tag) => {
          const openingEnd = tag.indexOf('>');
          const openingTag = tag.slice(0, openingEnd + 1);
          const src = attribute(openingTag, 'src');
          if (!isFile(src, file.name)) return tag;

          const attrs = preservedScriptAttributes(openingTag);
          return `<script data-file="${escapeAttribute(file.name)}"${attrs}>${js}</script>`;
        },
      );
    }
  }

  return html;
}
