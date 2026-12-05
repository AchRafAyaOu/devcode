import type { Locale } from '../content';

export type TemplateDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type TemplateLanguage = 'html' | 'css' | 'js';
export type TemplateTone = 'primary' | 'accent' | 'warm' | 'neutral';

export type TemplateFile = {
  name: string;       // basename only, e.g. "index.html"
  language: TemplateLanguage;
  source: string;
};

export type Template = {
  id: string;                                    // kebab-case
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  tags: string[];                                // from allowed vocabulary
  difficulty: TemplateDifficulty;
  minutes: number;                               // integer, 1..120
  tone: TemplateTone;
  entry: string;                                 // must exist in files
  files: TemplateFile[];                         // entry first
};

export const ALLOWED_TAGS = [
  'html', 'css', 'javascript', 'forms', 'dom', 'layout', 'animation',
] as const;
export type TemplateTag = (typeof ALLOWED_TAGS)[number];
