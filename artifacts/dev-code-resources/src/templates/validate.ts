import type { Template } from './types';
import { ALLOWED_TAGS } from './types';

const MAX_FILE_BYTES = 40 * 1024;
const MAX_TOTAL_BYTES = 80 * 1024;
const BANNED = [
  'localStorage', 'sessionStorage', 'document.cookie', 'fetch(',
  'XMLHttpRequest', 'WebSocket', 'window.open', 'window.parent',
];

export function assertTemplates(list: Template[]): void {
  const ids = new Set<string>();
  for (const t of list) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id)) {
      throw new Error(`Template id not kebab-case: ${t.id}`);
    }
    if (ids.has(t.id)) throw new Error(`Duplicate template id: ${t.id}`);
    ids.add(t.id);

    for (const loc of ['en', 'fr', 'ar'] as const) {
      if (!t.name[loc] || !t.description[loc]) {
        throw new Error(`Template ${t.id}: missing ${loc} name/description`);
      }
    }
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(t.difficulty)) {
      throw new Error(`Template ${t.id}: invalid difficulty`);
    }
    if (!Number.isInteger(t.minutes) || t.minutes < 1 || t.minutes > 120) {
      throw new Error(`Template ${t.id}: invalid minutes`);
    }
    if (t.tags.length === 0) throw new Error(`Template ${t.id}: no tags`);
    for (const tag of t.tags) {
      if (!(ALLOWED_TAGS as readonly string[]).includes(tag)) {
        throw new Error(`Template ${t.id}: unknown tag "${tag}"`);
      }
    }
    const names = t.files.map(f => f.name);
    if (new Set(names).size !== names.length) {
      throw new Error(`Template ${t.id}: duplicate file names`);
    }
    if (!names.includes(t.entry)) {
      throw new Error(`Template ${t.id}: entry "${t.entry}" not in files`);
    }
    const entryFile = t.files.find(f => f.name === t.entry)!;
    for (const f of t.files) {
      if (!/^[\w.-]+$/.test(f.name)) {
        throw new Error(`Template ${t.id}: invalid file name "${f.name}"`);
      }
      const bytes = new TextEncoder().encode(f.source).length;
      if (bytes > MAX_FILE_BYTES) {
        throw new Error(`Template ${t.id}/${f.name}: exceeds 40 KB`);
      }
      for (const b of BANNED) {
        if (f.source.includes(b)) {
          throw new Error(`Template ${t.id}/${f.name}: banned API "${b}"`);
        }
      }
      if (f.name !== t.entry && !entryFile.source.includes(f.name)) {
        throw new Error(`Template ${t.id}: "${f.name}" not referenced by entry`);
      }
    }
    const total = t.files.reduce(
      (s, f) => s + new TextEncoder().encode(f.source).length, 0
    );
    if (total > MAX_TOTAL_BYTES) {
      throw new Error(`Template ${t.id}: total source exceeds 80 KB`);
    }
  }
}
