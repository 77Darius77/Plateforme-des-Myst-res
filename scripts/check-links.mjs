// check-links.mjs — Vérifie que tous les liens/ressources internes de dist/
// (href/src commençant par "/") pointent vers un fichier réellement généré.
// Déterministe, hors-ligne, sans dépendance : remplace linkinator dans la CI.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const DIST = 'dist';

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const p = path.join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

function resolves(urlPath) {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return existsSync(path.join(DIST, 'index.html'));
  const rel = decodeURIComponent(clean).replace(/^\//, '').replace(/\/$/, '');
  if (!rel || rel.includes('..')) return false;
  return [
    path.join(DIST, rel),
    path.join(DIST, `${rel}.html`),
    path.join(DIST, rel, 'index.html'),
  ].some((c) => existsSync(c));
}

const pages = walk(DIST);
const broken = new Map();
const attrRe = /(?:href|src)="(\/[^"]*)"/g;

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (url.startsWith('//')) continue; // URL protocol-relative externe
    if (!resolves(url)) {
      if (!broken.has(url)) broken.set(url, []);
      broken.get(url).push(path.relative(DIST, page));
    }
  }
}

if (broken.size === 0) {
  console.log(`  ✅ Liens internes : ${pages.length} pages vérifiées, 0 lien cassé`);
  process.exit(0);
}

console.error(`  ❌ ${broken.size} lien(s) interne(s) cassé(s) :`);
for (const [url, refs] of broken) {
  console.error(`   ${url}  (${refs.length} page(s), ex. ${refs[0]})`);
}
process.exit(1);
