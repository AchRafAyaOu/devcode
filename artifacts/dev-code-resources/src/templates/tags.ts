import type { Locale } from '../content';

export const TEMPLATE_TAG_LABELS: Record<string, Record<Locale, string>> = {
  html:       { en: 'HTML',       fr: 'HTML',         ar: 'HTML' },
  css:        { en: 'CSS',        fr: 'CSS',          ar: 'CSS' },
  javascript: { en: 'JavaScript', fr: 'JavaScript',   ar: 'JavaScript' },
  forms:      { en: 'Forms',      fr: 'Formulaires',  ar: 'النماذج' },
  dom:        { en: 'DOM',        fr: 'DOM',          ar: 'DOM' },
  layout:     { en: 'Layout',     fr: 'Mise en page', ar: 'التخطيط' },
  animation:  { en: 'Animation',  fr: 'Animation',    ar: 'الحركة' },
};

export function templateTagLabel(tag: string, locale: Locale): string {
  return TEMPLATE_TAG_LABELS[tag]?.[locale] ?? tag;
}
