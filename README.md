# 🏨 Hotel-FrontEnd — Interface de gestion hôtelière

Application **Angular 21** pour le personnel d'un hôtel : tableau de bord, réservations, chambres, clients et factures. Elle consomme l'API **[HotelSolution](https://github.com/ForceTranquille/HotelSolution)** (ASP.NET Core .NET 10).

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Angular Material](https://img.shields.io/badge/Angular_Material-21-757575)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)

---

## Fonctionnalités

- **Tableau de bord** avec graphiques (ApexCharts)
- **Réservations** : création, suivi du statut
- **Chambres** et **clients** : liste, ajout, modification, suppression
- **Factures** et enregistrement des **paiements**
- **Connexion et inscription**, avec jeton JWT

## Architecture

```text
src/app/
├── core/          Intercepteur JWT et garde de route
├── services/      Un service par ressource de l'API (rooms, clients, invoices…)
├── models/        Types TypeScript alignés sur les DTOs de l'API
├── pages/         Écrans : dashboard, reservations, rooms, clients, invoices
├── components/    Barre latérale, barre du haut, cartes, loader
├── layout/        Mise en page commune aux écrans connectés
└── auth/          Connexion et inscription
src/environments/  Adresse de l'API (un seul endroit à modifier)
```

- **Composants standalone** et routes chargées à la demande (lazy loading).
- **Intercepteur HTTP** : ajoute `Authorization: Bearer <jeton>` à chaque appel, et renvoie vers la connexion si l'API répond 401.
- **Garde de route** : les écrans de l'application ne sont accessibles qu'une fois connecté.

## Démarrage

**Prérequis :** Node.js 20+ et l'API [HotelSolution](https://github.com/ForceTranquille/HotelSolution) lancée sur `http://localhost:5204`.

```bash
git clone https://github.com/ForceTranquille/Hotel-FrontEnd.git
cd Hotel-FrontEnd
npm install
npm start
```

Ouvrez `http://localhost:4200`, créez un compte, puis connectez-vous.

Si l'API tourne ailleurs, modifiez `src/environments/environment.ts`.

## Auteur

**Rabi Marhoum**, développeur Full Stack .NET / Angular
[LinkedIn](https://www.linkedin.com/in/rabimarhoum/) · rabi.marhoum@outlook.com
