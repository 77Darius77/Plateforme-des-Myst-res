// Fenêtre de publication : bornes en heure de Paris, fin exclusive.
export const DEBUT_FETES = Date.parse('2026-12-16T00:00:00+01:00');
export const FIN_FETES = Date.parse('2027-01-11T00:00:00+01:00');
const EDITION_FETES = '/editions-internes/fetes-2026/';

export function estEditionInterne(pathname) {
  try { pathname = decodeURIComponent(pathname); } catch { return false; }
  return /^\/editions-internes(?:\/|$)/i.test(pathname);
}

export async function servirAccueil(request, assets, maintenant = Date.now()) {
  let page;
  if (maintenant >= DEBUT_FETES && maintenant < FIN_FETES) {
    const url = new URL(EDITION_FETES, request.url);
    const edition = await assets.fetch(new Request(url, { method: request.method }));
    if (edition.status === 200) page = edition;
    else await edition.body?.cancel();
  }
  page ??= await assets.fetch(request);
  const response = new Response(page.body, page);
  // Le navigateur et les intermédiaires ne doivent pas conserver une édition
  // d’un côté à l’autre de la bascule ; les images et CSS restent cachables.
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
