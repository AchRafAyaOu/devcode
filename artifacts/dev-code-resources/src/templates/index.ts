import type { Template } from './types';
import { assertTemplates } from './validate';
import landingPage from './data/landing-page';
import todoApp from './data/todo-app';
import calculator from './data/calculator';

export * from './types';
export { templateTagLabel } from './tags';

export const templates: Template[] = [landingPage, todoApp, calculator];

if (import.meta.env?.DEV) {
  assertTemplates(templates);
}
