
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(__dirname, '../.seed-output.json');

export function loadSeedData() {
  const raw = readFileSync(seedPath, 'utf-8');
  return JSON.parse(raw);
}

export const seed = loadSeedData();

export const findProduct = (slug) => seed.products.find((p) => p.slug === slug);
export const activeProducts = seed.products.filter((p) => p.status === 'active');
export const draftProducts = seed.products.filter((p) => p.status === 'draft');
