<div align="center">

# 🏨 HotelSolution-Web

**Interface de gestion hôtelière en Angular 21**: réservations, chambres, clients, facturation et tableau de bord, connectée à une API ASP.NET Core sécurisée par JWT.

[![CI](https://github.com/ForceTranquille/HotelSolution-Web/actions/workflows/ci.yml/badge.svg)](https://github.com/ForceTranquille/HotelSolution-Web/actions/workflows/ci.yml)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C?logo=reactivex&logoColor=white)](https://rxjs.dev)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?logo=bootstrap&logoColor=white)](https://getbootstrap.com)
[![API](https://img.shields.io/badge/Backend-HotelSolution_.NET_10-512BD4?logo=dotnet&logoColor=white)](https://github.com/ForceTranquille/HotelSolution-API)

![Tableau de bord](docs/screenshots/dashboard.png)
<sub>Tableau de bord, avec des données de démonstration.</sub>

</div>

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Décisions techniques](#décisions-techniques)
- [Sécurité](#sécurité)
- [Démarrage](#démarrage)
- [Structure du projet](#structure-du-projet)
- [Pistes d'amélioration](#pistes-damélioration)

## Fonctionnalités

| Module | Ce que fait l'application |
|---|---|
| **Tableau de bord** | Nombre de réservations, revenus, clients uniques, **taux d'occupation du jour** calculé sur les chambres réelles, arrivées par jour (ApexCharts), filtres combinés et export CSV |
| **Réservations** | Création, modification, suppression ; la disponibilité est vérifiée côté API |
| **Chambres** | Gestion du parc : numéro, type, prix par nuit, statut |
| **Clients** | Fiches clients : ajout et suppression |
| **Factures** | Création et édition, enregistrement des paiements |
| **Authentification** | Inscription, connexion, déconnexion ; écrans réservés aux utilisateurs connectés |

![Écran des réservations : formulaire de création et liste des séjours](docs/screenshots/reservations.png)
<sub>Création d'une réservation : seules les chambres libres aux dates choisies peuvent être sélectionnées.</sub>

## Architecture

Application **standalone** (sans NgModule), découpée en couches. Les composants n'appellent jamais `fetch` ni une URL en dur : ils passent par `HttpClient`, et chaque requête traverse l'intercepteur JWT.

```mermaid
flowchart LR
    U([Utilisateur]) --> R{{Router}}
    R -- authGuard --> L[Layout<br/>sidebar + topbar]
    R -. sans jeton .-> LG[Login]
    L --> P[Pages<br/>dashboard, rooms, clients…]
    P --> S[Services<br/>room, client, invoice…]
    S --> H[HttpClient]
    LG --> H
    H --> I[authInterceptor<br/>Authorization: Bearer]
    I --> API[(HotelSolution API<br/>ASP.NET Core .NET 10)]
    API -- 401 --> I
    I -. jeton expiré .-> LG
```

La configuration est déclarée à un seul endroit, `app.config.ts` :

```ts
provideRouter(routes),                               // routes chargées à la demande
provideHttpClient(withInterceptors([authInterceptor])), // JWT sur chaque appel
provideZoneChangeDetection({ eventCoalescing: true }),
{ provide: LOCALE_ID, useValue: 'fr' },              // dates et nombres en français
{ provide: DEFAULT_CURRENCY_CODE, useValue: 'CAD' }  // montants en dollars canadiens
```

## Décisions techniques

| Choix | Pourquoi |
|---|---|
| **Composants standalone + `loadComponent`** | Chaque écran est un fichier JavaScript séparé, téléchargé seulement quand on l'ouvre : le premier chargement reste léger. |
| **Intercepteur fonctionnel (`HttpInterceptorFn`)** | Le jeton est ajouté au même endroit pour toute l'application ; une réponse 401 renvoie à la connexion, sans dupliquer cette logique dans chaque service. |
| **Garde fonctionnelle (`CanActivateFn`)** | Les routes de l'application sont protégées dans `app.routes.ts`, pas dans chaque composant. |
| **Adresse de l'API dans `environments/`** | Changer de serveur, par exemple pour la production, se fait dans un seul fichier. |
| **Nouvelle syntaxe de templates (`@for`, `@if`, `@empty`)** | Plus lisible que `*ngFor` et `*ngIf`, et chaque liste a un état vide explicite. |
| **Polices et icônes embarquées** (`@fontsource/inter`, `material-icons`) | Aucun appel à un CDN externe : l'application fonctionne hors ligne et la compilation de production ne dépend pas du réseau. |
| **Thème centralisé** (`styles.scss`, variables Bootstrap et CSS) | Une seule palette et un seul gabarit de page pour tous les écrans. |

## Sécurité

- Le jeton JWT est envoyé dans l'en-tête `Authorization`, jamais dans l'URL.
- Toutes les routes métier de l'API exigent un jeton valide. L'interface ne fait que refléter ces règles : la vraie protection est côté serveur.
- L'API n'accepte que l'origine du frontend (CORS limité à `http://localhost:4200` en développement).
- **Compromis assumé :** le jeton est stocké dans `localStorage`, ce qui est simple mais exposé en cas de faille XSS. Pour une mise en production, le prochain pas serait un cookie `HttpOnly` avec un jeton de rafraîchissement (voir les pistes d'amélioration).

## Démarrage

**Prérequis :** Node.js 20 ou plus, et l'API **[HotelSolution-API](https://github.com/ForceTranquille/HotelSolution-API)** lancée sur `http://localhost:5204`.

```bash
git clone https://github.com/ForceTranquille/HotelSolution-Web.git
cd HotelSolution-Web
npm install
npm start          # http://localhost:4200
```

Créez un compte depuis l'écran de connexion, puis connectez-vous.

| Commande | Rôle |
|---|---|
| `npm start` | Serveur de développement avec rechargement automatique |
| `npm run build` | Compilation de production dans `dist/` |
| `npm run watch` | Compilation continue en mode développement |
| `npm test` | Tests unitaires |

**Configuration :** l'adresse de l'API se trouve dans `src/environments/environment.ts`.

## Structure du projet

```text
src/
├── app/
│   ├── core/            authInterceptor (JWT, 401) et authGuard
│   ├── layout/          gabarit des écrans connectés
│   ├── components/      sidebar, topbar, card, loader
│   ├── pages/           dashboard, reservations, rooms, clients, invoices
│   ├── services/        un service HTTP par ressource de l'API
│   ├── models/          types TypeScript alignés sur les DTOs de l'API
│   ├── auth/            connexion et inscription
│   ├── app.config.ts    configuration de l'application
│   └── app.routes.ts    routes, titres de page et garde
├── environments/        adresse de l'API
└── styles.scss          thème global
```

## Pistes d'amélioration

- [ ] Cookie `HttpOnly` et jeton de rafraîchissement à la place de `localStorage`
- [ ] Passer l'état des pages aux **signals** pour se passer de `zone.js`
- [ ] Tests de bout en bout (Playwright) sur la connexion et la réservation
- [ ] Pagination côté serveur dans les tableaux
- [ ] Gestion des rôles (administrateur, réception) dans l'interface

## Auteur

**Rabi Marhoum**, développeur Full Stack .NET / Angular, Lanaudière (Québec)
[LinkedIn](https://www.linkedin.com/in/rabimarhoum/) · [rabi.marhoum@outlook.com](mailto:rabi.marhoum@outlook.com) · [GitHub](https://github.com/ForceTranquille)
