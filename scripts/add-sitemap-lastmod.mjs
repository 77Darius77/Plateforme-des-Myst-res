// add-sitemap-lastmod.mjs — Injecte <lastmod> dans dist/sitemap-0.xml à partir
// des dates JSON-LD (dateModified / datePublished) de chaque page générée.
// Exécuté après `astro build`. Les pages sans date sont laissées sans lastmod
// (ne jamais inventer une date : un lastmod faux dégrade la confiance de Google).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const SITEMAP = path.join(DIST, 'sitemap-0.xml');
const SITE = 'https://plateforme-des-mysteres.com';

if (!existsSync(SITEMAP)) {
  console.warn('  ⚠ sitemap-0.xml introuvable — lastmod ignoré');
  process.exit(0);
}

function htmlPathFor(url) {
  const rel = url.replace(SITE, '').replace(/^\/|\/$/g, '');
  const candidates = rel
    ? [path.join(DIST, rel, 'index.html'), path.join(DIST, `${rel}.html`)]
    : [path.join(DIST, 'index.html')];
  return candidates.find((c) => existsSync(c)) || null;
}

function datesFor(file) {
  const html = readFileSync(file, 'utf8');
  const dates = [];
  for (const key of ['dateModified', 'datePublished']) {
    const re = new RegExp(`"${key}"\\s*:\\s*"([0-9]{4}-[0-9]{2}-[0-9]{2})`, 'g');
    let m;
    while ((m = re.exec(html))) dates.push(m[1]);
  }
  dates.sort();
  return dates.at(-1) || null;
}

const xml = readFileSync(SITEMAP, 'utf8');
let withDate = 0;
let total = 0;

const out = xml.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
  total++;
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (!loc) return block;
  const file = htmlPathFor(loc);
  const lastmod = file ? datesFor(file) : null;
  if (!lastmod) return block;
  withDate++;
  if (block.includes('<lastmod>')) return block;
  return block.replace('</loc>', `</loc><lastmod>${lastmod}</lastmod>`);
});

writeFileSync(SITEMAP, out, 'utf8');
console.log(`  ✅ Sitemap : ${withDate}/${total} URL avec lastmod`);
