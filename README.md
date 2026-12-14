# FanBase Rick and Morty

Projet final du module React – B3 CDA, IPI Blagnac (IGENSIA TECH 2026-2027).

Catalogue des personnages de la série *Rick and Morty* : liste paginée, recherche par nom, filtre par statut et fiche détaillée de chaque personnage.

**Site en ligne :** https://david-igensia.github.io/fanbase-rick-and-morty/
**Données :** [The Rick and Morty API](https://rickandmortyapi.com)

## Équipe

| Membre | Partie |
| --- | --- |
|Oscar David LARGO LOPEZ | Routeur, navigation, fiche détail, page 404, `Loader`, `ErrorMessage`, déploiement |
| Reda DIOURI | Catalogue (liste, recherche, filtre, pagination), page d'accueil, `CharacterImage`, tests |

## Fonctionnalités

- Navigation avec `NavLink` : lien actif et `aria-current`.
- Catalogue avec chargement, erreur, liste vide et pagination.
- Recherche par nom et filtre par statut (champs contrôlés avec `label`).
- Fiche d'un personnage : `/catalogue/:id`.
- Messages clairs pour un id inexistant, un id invalide, une adresse inconnue ou une coupure réseau.

## Lancer le projet

Prérequis : Node.js (LTS) et Git.

```bash
git clone https://github.com/david-igensia/fanbase-rick-and-morty.git
cd fanbase-rick-and-morty
npm install
npm run dev
```

Ouvrir ensuite http://localhost:5173/fanbase-rick-and-morty/

| Commande | Rôle |
| --- | --- |
| `npm run build` | Version de production |
| `npm run lint` | Vérification du code |
| `node --test tests/api.test.mjs` | Tests du service API |

## Pages

| URL | Page |
| --- | --- |
| `/` | Accueil |
| `/catalogue` | Liste des personnages |
| `/catalogue/:id` | Fiche d'un personnage |
| `*` | Page introuvable |

## Architecture

```mermaid
flowchart TD
    main[main.jsx<br/>BrowserRouter] --> App[App.jsx<br/>Navbar + Routes]
    App --> Home[HomePage]
    App --> Cat[CataloguePage]
    App --> Det[DetailPage]
    App --> NF[NotFoundPage]
    Cat --> Comp[Loader · ErrorMessage · CharacterImage]
    Det --> Comp
    Cat -->|getCharacters| API[api.js]
    Det -->|getCharacter| API
    API -->|fetch| RM[(Rick and Morty API)]
```

Les pages n'appellent jamais `fetch` directement : tous les appels passent par `api.js`. Chaque chargement gère trois états : chargement, erreur et données.

## Organisation Git

```mermaid
gitGraph
    commit id: "Initialisation"
    branch dev
    branch dev-david
    commit id: "Routeur, navbar"
    commit id: "Fiche détail"
    checkout dev
    merge dev-david
    branch dev-reda
    commit id: "Catalogue"
    commit id: "Pagination"
    checkout dev
    merge dev-reda
    checkout main
    merge dev
```

Chacun travaille sur sa branche, fusionne dans `dev`, puis `dev` est fusionnée dans `main` à la fin. Un push sur `main` déploie le site sur GitHub Pages (GitHub Actions).

## Note

Le fichier de tests `tests/api.test.mjs` et la version robuste de `api.js` (cache, nouvelles tentatives) ont été réalisés avec l'aide d'une IA. Nous avons demandé au professeur s'ils pouvaient rester dans le projet.