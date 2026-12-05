import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ui } from '../src/App';
import {
  categories,
  lessons,
  paths,
  projects,
  type Locale,
} from '../src/content';
import { categoryLabel, labels, lessonTags } from '../src/refinements';
import { templates } from '../src/templates';
import { TEMPLATE_TAG_LABELS } from '../src/templates/tags';

const locales: Locale[] = ['en', 'fr', 'ar'];
const outputDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../static_site');

const localizedLabels = Object.fromEntries(
  locales.map((locale) => {
    const { aboutDetail, ...serializable } = labels[locale];
    return [locale, { ...serializable, aboutDetail: aboutDetail(lessons.length) }];
  }),
);

const localizedCategories = categories.map((category) => ({
  id: category,
  labels: Object.fromEntries(
    locales.map((locale) => [locale, categoryLabel(category, locale)]),
  ),
}));

const localizedTags = Object.fromEntries(
  lessons.map((lesson) => [
    lesson.slug,
    Object.fromEntries(
      locales.map((locale) => [locale, lessonTags(lesson.slug, locale)]),
    ),
  ]),
);

const data = {
  site: {
    name: 'Dev Code Resources',
    defaultLocale: 'en',
  },
  locales,
  ui,
  labels: localizedLabels,
  categories: localizedCategories,
  tags: localizedTags,
  lessons: lessons.map((lesson) => ({
    ...lesson,
    categoryLabel: Object.fromEntries(
      locales.map((locale) => [
        locale,
        categoryLabel(lesson.category, locale),
      ]),
    ),
  })),
  paths,
  projects,
  templates,
  templateTagLabels: TEMPLATE_TAG_LABELS,
};

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  path.join(outputDir, '.content-data.json'),
  `${JSON.stringify(data, null, 2)}\n`,
  'utf8',
);

process.stdout.write(
  `Exported ${lessons.length} lessons, ${paths.length} paths, ${projects.length} projects, and ${templates.length} templates in ${locales.length} languages.\n`,
);
