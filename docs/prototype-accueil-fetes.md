# Les Nuits de décembre — accueil de saison

- **Activation** : sous Cloudflare Worker, `/` sert l’édition saisonnière du 16 décembre 2026 au dimanche 10 janvier 2027 inclus (heure de Paris). Retour automatique à l’accueil habituel le lundi 11 janvier 2027 à 0 h. `worker/accueil-fetes.js` contrôle la période à chaque requête, sans tâche planifiée ni cache d’accueil persistant. En cas d’édition indisponible, repli sur l’accueil habituel.
- **Source statique** : `src/pages/editions-internes/fetes-2026.astro`, hors sitemap et non accessible directement via le Worker. La page publiée garde le canonique `/` et les métadonnées de l’accueil.
- **Paillettes** : effet local à l’édition des fêtes, souris seulement, sans interception des clics et respectant le réglage de réduction des animations.
- **Vérifications** : `node --test scripts/test-accueil-fetes.mjs` couvre les bornes de date, le repli et `HEAD`. Compiler puis tester avec `npx wrangler dev --local` pour reproduire la bascule du site public.

## Aperçu de développement

- **Aperçu réseau local** : `http://192.168.1.62:8099/apercus/fetes/`. L’accueil normal reste à `/`. Aucun changement envoyé au dépôt distant.
- **Construction** : `APERCU_ACCUEIL_FETES=1 npm run build`, puis `node scripts/check-links.mjs`. La compilation habituelle ne crée pas cette route ; `noindex` et exclusion du sitemap en complément.
- **Implémentation** : `src/pages/index.astro` partage le contenu de l’accueil ; la variante remplace uniquement sa couverture et la carte Atlas placée sous celle-ci par `src/components/AccueilFetes.astro`, avec `FetesVitrail.astro` pour l’illustration. Les sections, contenus et liens existants en dessous ne sont pas dupliqués.
- **Si la variante est validée** : convenir d’une date de retour et d’un mécanisme de bascule côté serveur/cache ou d’un déploiement programmé ; garder l’accueil normal comme état de retour. Ne pas activer la variante saisonnière sur `/` ni promettre un retour automatique avant validation et essai des deux états.
