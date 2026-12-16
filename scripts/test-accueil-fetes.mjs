import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEBUT_FETES, FIN_FETES, estEditionInterne, servirAccueil } from '../worker/accueil-fetes.js';

const origine = 'https://plateforme-des-mysteres.com';
function simulerAssets(codeEdition = 200) {
  const urls = [];
  return {
    urls,
    async fetch(req) {
      const url = new URL(req.url);
      urls.push([url.pathname, url.search, req.method]);
      const saison = estEditionInterne(url.pathname);
      return new Response(req.method === 'HEAD' ? null : saison ? 'fêtes' : 'classique', {
        status: saison ? codeEdition : 200,
        headers: { 'Cache-Control': 'public, max-age=300' },
      });
    },
  };
}

test('bascule en heure de Paris, sans mémoire entre deux requêtes', async () => {
  assert.equal(new Date(FIN_FETES).toISOString(), '2027-01-10T23:00:00.000Z');
  const assets = simulerAssets();
  const req = new Request(`${origine}/?source=accueil`);
  for (const [instant, texte] of [[DEBUT_FETES - 1, 'classique'], [DEBUT_FETES, 'fêtes'], [FIN_FETES - 1, 'fêtes'], [FIN_FETES, 'classique'], [FIN_FETES + 86400000, 'classique']]) {
    const page = await servirAccueil(req, assets, instant);
    assert.equal(await page.text(), texte);
    assert.equal(page.headers.get('Cache-Control'), 'no-store');
  }
  assert.equal(assets.urls[0][1], '?source=accueil');
  assert.deepEqual(assets.urls[1], ['/editions-internes/fetes-2026/', '', 'GET']);
});

test('édition indisponible : repli sur l’accueil classique', async () => {
  const assets = simulerAssets(404);
  const page = await servirAccueil(new Request(`${origine}/`), assets, DEBUT_FETES);
  assert.equal(await page.text(), 'classique');
  assert.equal(page.status, 200);
  assert.equal(assets.urls.length, 2);
});

test('HEAD conserve la méthode et ne renvoie pas de corps', async () => {
  const assets = simulerAssets();
  const page = await servirAccueil(new Request(`${origine}/`, { method: 'HEAD' }), assets, DEBUT_FETES);
  assert.equal(page.body, null);
  assert.equal(assets.urls[0][2], 'HEAD');
});

test('identification des routes d’édition internes et de leurs formes encodées', () => {
  for (const path of ['/editions-internes', '/editions-internes/fetes-2026', '/editions-internes/fetes-2026/index.html', '/%65ditions-internes/fetes-2026/', '/editions-internes%2ffetes-2026/']) assert.ok(estEditionInterne(path), path);
  for (const path of ['/', '/astrologie/2027/', '/editions-internes-autres/', '/%']) assert.ok(!estEditionInterne(path), path);
});
