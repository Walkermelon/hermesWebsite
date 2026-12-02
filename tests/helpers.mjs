import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const read = (file) => readFileSync(join(ROOT, file), 'utf8');
export const htmlFiles = () =>
  readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
// The <noscript> nav is identical on every page; excluding it keeps word
// counts and name audits honest about actual page content.
export const stripTags = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<noscript>[\s\S]*?<\/noscript>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
export const EPISODES = [
  'birth.html', 'cattle.html', 'art.html',
  'moly.html', 'souls.html', 'argos.html',
];
