# FanBase Rick & Morty

Projet étudiant React et Vite utilisant The Rick and Morty API.

## Démarrer

```bash
npm install
npm run dev
```

## Vérifier

```bash
npm run build
npm run lint
node --test tests/api.test.mjs
npm audit
```

Les tests API simulent les réponses et les pannes : ils ne sollicitent pas le service public.

## Organisation

- `src/api.js` : liste, fiche, validation, cache mémoire et reprise des requêtes.
- `src/pages/CataloguePage.jsx` : recherche, filtre, pagination et récupération après erreur.
- `src/pages/DetailPage.jsx` : fiche et gestion des identifiants absents ou invalides.
- `src/components/CharacterImage` : chargement progressif et reprise des images.

Les recherches attendent une pause de 300 ms. Une requête dure au maximum 8 secondes par tentative, avec au plus trois tentatives en cas de panne temporaire. Les erreurs 404 ne sont pas relancées. Un Retry-After long affiche un message et laisse réessayer plus tard. Le cache conserve au maximum 30 réponses réussies pendant 5 minutes, seulement dans la mémoire de l'onglet.

Un échec définitif affiche un bouton pour réessayer la page sans actualiser tout le site. Les requêtes obsolètes sont annulées quand les filtres changent ou que la page est quittée.

## Déploiement

Le serveur doit renvoyer `index.html` pour les routes de l'application afin que l'actualisation d'une fiche fonctionne. L'application dépend d'une API externe : les coupures réseau ou le blocage de son domaine ne peuvent pas être supprimés par le frontend.
