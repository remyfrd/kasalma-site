# kasalma-site

Site public de Kasalma (kasalma.com), hébergé sur **GitHub Pages**. Il contient la page d'accueil avec la liste d'attente, les conditions d'utilisation (`/fr/cgu/`) et la politique de confidentialité (`/fr/confidentialite/`). Ces deux dernières adresses sont celles à donner à l'App Store et à Google Play.

| Dossier | Contenu |
|---|---|
| `docs/` | **le site publié** : HTML + CSS statique, sans build. Les couleurs et la typo viennent du handoff design ; Nunito est servie par le site. |
| `tools/` | suivi des chiffres, repris de PokerPerf : collecte, rapport mensuel, IndexNow, image de partage. Ce dossier n'est pas publié. |
| `seo/` | les mots-clés à faire mesurer dans Google Keyword Planner. |

## Aperçu local

```sh
cd docs && python3 -m http.server 8000   # puis http://localhost:8000
```

## Mise en ligne (à faire par Rémy)

1. **GitHub** : créer le dépôt `kasalma-site`, puis `git remote add origin git@github.com:<compte>/kasalma-site.git && git push -u origin main`.
2. **Pages** : Settings > Pages > « Deploy from a branch », branche `main`, dossier **`/docs`**. Le fichier `docs/CNAME` déclare déjà `kasalma.com`.
3. **DNS chez OVH** (kasalma.com pointe aujourd'hui sur la page de parking OVH) :
   - enregistrements `A` de `kasalma.com` vers 185.199.108.153, 185.199.109.153, 185.199.110.153 et 185.199.111.153, en supprimant l'`A` actuel 213.186.33.5 ;
   - `www` en `CNAME` vers `<compte>.github.io.` ;
   - une fois le certificat émis, cocher « Enforce HTTPS » dans Pages.
4. **Liste d'attente** : créer un formulaire « Kasalma » dans Formspree (même compte que PokerPerf), puis remplacer `FORMSPREE_ID` par son identifiant dans `docs/index.html` (2 formulaires).
5. **Mesure d'audience** : dans Cloudflare, Web Analytics > Add a site > `kasalma.com`. Coller le jeton du beacon dans `CF_BEACON_TOKEN` (`docs/assets/site.js`). La mesure ne tourne que sur kasalma.com, jamais en local.
6. **Search Console** : ajouter la propriété de domaine `kasalma.com` (vérification par enregistrement TXT chez OVH), puis soumettre `https://kasalma.com/sitemap.xml`. Dans Bing Webmaster Tools, importer depuis Search Console.
7. **Brancher le rapport mensuel** : créer `~/.config/kasalma-report/config.json` :
   ```json
   {"gsc_site": "sc-domain:kasalma.com", "cf_site_tag": "<siteTag Cloudflare>", "formspree_form": "<id>"}
   ```
   Le `siteTag` n'est pas le jeton du beacon : il apparaît dans l'URL de la page Web Analytics du site. La clé API Formspree, facultative, va dans `~/.config/kasalma-report/formspree_key` (sinon le nombre d'inscrits est à lire dans Formspree).

## Liens d'invitation (`kasalma.com/r/<code>`)

Dans l'app, on invite un autre adulte avec un message qui contient `https://kasalma.com/r/<code>` (ex. `CHEZJULIE-K7P4QX`).

- **App installée** : le lien ouvre l'app directement, grâce aux fichiers d'association `docs/.well-known/apple-app-site-association` (liens universels iOS, chemins `/r/*` seulement) et `docs/.well-known/assetlinks.json` (App Links Android, package `com.kasalma.app`).
- **Sinon** : le lien arrive sur le site. GitHub Pages ne sait pas servir des chemins dynamiques, mais il sert `docs/404.html` pour toute adresse absente, **en gardant l'adresse demandée**. Ce 404 charge `assets/invitation.js` : si l'adresse commence par `/r/`, le script remplace la page 404 par l'invitation (modèle `<template>` dans le même fichier), sinon la page 404 normale reste. C'est la technique la plus robuste sur Pages : pas de redirection, pas de page par code, et l'adresse reste celle du message.
- L'invitation affiche le code (lu dans l'adresse, mis en majuscules, vérifié avec `^[A-Z0-9-]{6,40}$`, affiché par `textContent`), un bouton « Copier le code », les boutons des deux stores et un lien `kasalma://r/<code>`. Code absent ou invalide : invitation générique qui demande le code. Aucun appel à l'API.
- La page répond avec un statut HTTP 404 et porte `noindex` : elle n'est ni indexée ni dans le sitemap. Les aperçus de lien (WhatsApp, SMS) affichent donc peu de chose : c'est le texte du message qui explique l'invitation.
- `docs/.nojekyll` (déjà présent) empêche Jekyll d'ignorer le dossier `.well-known`. Le site n'utilise pas Jekyll.

## Suivi des chiffres (`tools/`)

Les identifiants viennent de PokerPerf : même compte Google (`~/.config/pokerperf-gsc/`) et même compte Cloudflare (`~/.config/pokerperf-cf/`). Rien de secret n'est dans le dépôt.

- `python3 -I tools/collect.py` affiche les chiffres de Search Console (28 derniers jours comparés aux 28 précédents), de Cloudflare et le nombre d'inscrits (total, Android/iPhone, formulaire du haut ou du bas). Il ne garde jamais les adresses e-mail.
- **Rapport mensuel** : le cron `45 6 1 * *` lance `tools/run-rapport.sh`, qui collecte les chiffres, demande l'analyse à Claude, puis envoie l'e-mail « Rapport Kasalma » à Rémy seulement (garde-fou `tools/guard-send.py`). Le script ne fait rien tant que le fichier `config.json` n'existe pas. Les instantanés sont rangés dans `~/.local/share/kasalma-report/`.
- **IndexNow** : après chaque push, une fois la page publiée, lancer `python3 -I tools/indexnow.py --since <ancien HEAD>`. Cela prévient Bing (donc aussi ChatGPT Search, Copilot et DuckDuckGo). La clé publique est `docs/<clé>.txt`.
- **Image de partage** : gabarit `tools/og/og-cover.html`, rendu avec `chrome --headless=new --window-size=1200,630 --screenshot=docs/assets/img/og-cover.png file://$PWD/tools/og/og-cover.html`.

## À compléter avant publication

L'éditeur (repris de PokerPerf), le service d'e-mails (Brevo, comme PokerPerf) et contact@kasalma.com sont en place. Il reste :

- **Médiateur de la consommation** : il est obligatoire pour vendre à des particuliers. Le nommer dans les CGU (§ 15) avant d'ouvrir l'offre premium.
- **Vérifier le service d'e-mails** : si l'API Kasalma n'utilise pas Brevo, corriger la confidentialité (§ 6).
- **Lien App Store** : remplacer `APP_STORE_URL` dans `docs/assets/invitation.js` par l'adresse de la fiche (`https://apps.apple.com/fr/app/kasalma/id<numéro>`). En attendant, le bouton mène à l'accueil. `PLAY_STORE_URL` est déjà rempli (`https://play.google.com/store/apps/details?id=com.kasalma.app`) : il marchera dès que la fiche Play sera publique.
- **Liens universels iOS** : remplacer `TEAM_ID` (2 fois) dans `docs/.well-known/apple-app-site-association` par le Team ID (Apple Developer > Membership). GitHub Pages sert ce fichier sans `Content-Type: application/json` : c'est accepté par le CDN d'Apple depuis iOS 14, mais il faut vérifier après la mise en ligne avec l'outil de validation d'Apple (ou `curl https://app-site-association.cdn-apple.com/a/v1/kasalma.com`).
- **App Links Android** : remplacer `SHA256_FINGERPRINT_DE_LA_CLE_DE_SIGNATURE_PLAY` dans `docs/.well-known/assetlinks.json` par l'empreinte SHA-256 de la clé de signature d'app (Play Console > Intégrité de l'app > Signature d'app). Pour tester aussi les builds hors Play (EAS), ajouter leur empreinte dans la même liste. Vérifier ensuite avec `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://kasalma.com&relation=delegate_permission/common.handle_all_urls`.
- Ajouter au tableau des prestataires tout nouvel outil : gestion d'abonnements (RevenueCat…), suivi d'erreurs (Sentry…).

Les textes légaux décrivent la v1 prévue dans `../cadrage-v1.md`. Il faut les relire à chaque nouvelle fonction qui touche aux données. Aucun juriste ne les a validés.
