---
title: Configuration de l'environnement de développement - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Configuration de l'environnement de développement - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Configuration de l'environnement de développement

---

**Date de création :** 10/01/2026 - T. KARCHER
**Date de modification :** 14/03/2026 - T. KARCHER
**Matière :** Documentation

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document permet de reconstituer l'environnement de développement de façon autonome.

### Prérequis système

- Node.js 20+ (LTS recommandé)
- Docker 24+ avec Docker Compose
- Git 2.40+
- Éditeur : Visual Studio Code (recommandé pour ESLint/Prettier)

## 2. Organisation globale du projet

Le projet Cookly est organisé selon une architecture multi-services séparant clairement les responsabilités :

```bash
cookly/
├── frontend/       # Application React développée avec Vite
├── backend/        # API REST Node.js/Express
├── mock-api/		# API simulée pour développement frontend - temporaire
├── infra/          # Configuration pour l'environnement de développement
├── tests/
├── docs/           # Documentation des livrables
├── .gitignore
└── README.md
```

## 3. Frontend React

### 3.1 Stack technique

- React 19.2.0 avec Vite 7.2.4
- react-router-dom 7.12.0
- zustand 5.0.9
- react-toastify 11.0.5
- luxon 3.7.2
- lucide-react 0.562.0

### 3.2 Installation

```bash
cd frontend
npm install
```

### 3.3 Architecture

```bash
src/
├── components/
│   ├── atoms/      # Boutons, inputs, badges
│   ├── molecules/  # Cards, filters
│   └── organisms/  # Sections complètes
├── pages/
├── layouts/
├── hooks/
├── stores/         # Zustand
├── services/       # Appels API (fetch)
└── routes/
```

Conventions :

- Composants : `Button/Button.jsx` + `Button.module.css`
- Variables/fonctions : camelCase
- Hooks : `useNom`

### 3.4 Configuration ESLint et Prettier

**ESLint** :

- Règles JavaScript recommandées
- Règles React (JSX runtime, hooks)
- Plugin react-refresh pour Vite
- Désactivation de prop-types (projet sans TypeScript)
- Warnings sur variables inutilisées et console.log
- **Plugin JSDoc** : documentation obligatoire pour composants et hooks exportés

**Prettier** :

- Formatage automatique du code
- Règles : guillemets simples, point-virgules, indentation 2 espaces
- Intégré à ESLint pour éviter les conflits

**JSDoc** :

Documentation obligatoire (niveau warning) pour :

- Composants React exportés
- Custom hooks exportés

Exemple :

```javascript
/**
 * Affiche une carte de recette cliquable
 * @param {object} props
 * @param {Recipe} props.recipe - La recette à afficher
 * @returns {JSX.Element}
 */
export const RecipeCard = ({ recipe }) => {
  return <div>{recipe.title}</div>;
};
```

**VSCode** (configuration locale, dépendante du dev) :

- Auto-fix ESLint à la sauvegarde
- Formatage Prettier à la sauvegarde

**Fichiers de configuration :**

- `eslint.config.js` : configuration ESLint
- `.prettierrc` : configuration Prettier
- `.vscode/settings.json` : intégration VSCode

### 3.5 Scripts

```bash
npm run dev    # Démarre le serveur de dev
npm run build  # Build de production
npm run lint   # Vérification ESLint
```

## 4. API Mock (json-server)

Temporaire pour développement frontend.

```bash
cd mock-api
npx json-server db.json --host 0.0.0.0
```

## 5. Backend Node.js/Express

### 5.1 Stack technique

- Node.js 20+ (LTS)
- Express 5.2.1
- Prisma ORM 7.3.0 (avec adapter PostgreSQL)
- PostgreSQL 17 (via Docker)
- tsx 4.21+ (exécution ES modules en dev)
- Babel 7.28+ (transpilation pour Jest)
- ESLint 9.39+ (linting)
- Jest 30.2+ (testing)
- Prettier 3.7+ (formatting)

**Dépendances métier :**
- bcrypt 6.0+ (hachage mots de passe)
- jsonwebtoken 9.0+ (JWT)
- cookie-parser 1.4+ (lecture cookies httpOnly)
- zod 4.3+ (validation des entrées)
- helmet 8.1+ (headers de sécurité)
- express-rate-limit 8.2+ (limitation de débit)
- cloudinary 2.9+ (upload et transformation d'images)
- multer 2.1+ (gestion multipart/form-data)
- nodemailer 7.0+ (envoi d'emails)
- node-cron 4.2+ (tâches planifiées)
- jszip 3.10+ (export ZIP pour RGPD)
- luxon 3.7+ (manipulation des dates)

### 5.2 Installation

```bash
cd backend
npm install
```

### 5.3 Architecture

```bash
src/
├── app.js           # Configuration Express
├── server.js        # Démarrage du serveur
├── config/
│   ├── env.js       # Variables d'environnement
│   └── database.js  # Connexion PostgreSQL (Prisma)
├── middleware/
│   ├── auth.js      # Authentification JWT
│   ├── errorHandler.js
│   └── requestLogger.js
├── routes/
│   ├── index.js     # Agrégation des routes
│   ├── auth.js      # POST /auth/register, /login
│   ├── users.js
│   ├── recipes.js
│   ├── ingredients.js
│   ├── reviews.js
│   ├── admin.js
│   └── moderation.js
└── utils/
    ├── response.js  # Format API standardisé
    └── errors.js    # Erreurs personnalisées

prisma/
├── schema.prisma    # Schéma de données Prisma
└── generated/       # Client Prisma généré (gitignored)
```

Conventions :

- Routes : un fichier par ressource
- Middleware : ordre d'exécution important
- Response format : voir `utils/response.js`

### 5.4 Configuration ESLint et Prettier

**ESLint** :

- Configurations recommandées
- Environnement Node.js
- Globals autorisés : console, process
- Variables inutilisées : warning si commence par `_`

**Prettier** :

- Règles : guillemets simples, point-virgules, indentation 2 espaces
- Print width : 100 caractères
- Intégré à ESLint pour éviter les conflits

**Fichiers de configuration :**

- `eslint.config.js` : configuration ESLint moderne (flat config)
- `.prettierrc` : configuration Prettier
- `babel.config.js` : transpilation ES modules

### 5.5 Configuration Jest

**Setup :**

- `jest.config.mjs` : configuration Jest
- `jest.setup.js` : variables d'environnement de test

**Détection des tests :**

- Fichiers : `**/__tests__/**/*.test.js` ou `**/*.test.js`
- Coverage collecté : `src/**/*.js`
- Timeout : 10 secondes (async operations)

**Exécution :**

```bash
npm test                    # Lancer les tests avec coverage
npm run lint                # Vérifier ESLint
npm run lint:fix            # Auto-corriger ESLint
```

### 5.6 Variables d'environnement

Créer un fichier `.env` à la racine du backend (basé sur `.env.example`) :

```bash
# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=votre-clé-secrète-très-longue-et-aléatoire
JWT_EXPIRE=1h
REFRESH_TOKEN_EXPIRE=7d

# Database (PostgreSQL via Docker)
DATABASE_URL=postgresql://user:password@localhost:5432/cookly

# CORS
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Logging
LOG_LEVEL=debug
```

**Connexion PostgreSQL :**

- `user:password` : identifiants Docker (configurés dans `docker-compose.dev.yml`)
- `localhost:5432` : accessible depuis la machine hôte
- `cookly` : nom de la base de données

**Sécurité :**

- `.env` n'est **jamais** commité (voir `.gitignore`)
- `.env.example` fourni comme template
- JWT_SECRET minimum 32 caractères
- Credentials PostgreSQL différentes en production

### 5.7 Scripts

```bash
npm run dev      # Démarrage serveur de dev (tsx --watch)
npm test         # Lancer tests avec coverage
npm run lint     # Vérification ESLint
npm run lint:fix # Auto-correction ESLint
```

### 5.8 Format des réponses API

Standardisé via `src/utils/response.js` :

**Succès (200/201) :**

```json
{
  "status": "success",
  "data": {
    /* ressource */
  },
  "message": "Optionnel"
}
```

**Erreur (400/401/404/etc) :**

```json
{
  "status": "error",
  "error": "Description de l'erreur",
  "code": "ERROR_CODE",
  "fields": {
    /* erreurs de validation */
  }
}
```

## 6. Base de données PostgreSQL

### 6.1 Stack

- PostgreSQL 17 (Alpine)
- Prisma ORM 7.2.0
- Adapter : `@prisma/adapter-pg` + `pg`

### 6.2 Initialisation

La base de données est automatiquement initialisée au premier démarrage Docker :

1. **Schéma** : `/backend/database/database_schema.sql` exécuté
2. **Données test** : `/backend/database/database_seed.sql` exécuté
3. **Client Prisma** : généré via `prisma/schema.prisma`

### 6.3 Accès local

```bash
psql postgresql://user:password@localhost:5432/cookly
```

### 6.4 Prisma commands

```bash
cd backend
npx prisma db pull       # Introspect la base (génère schema.prisma)
npx prisma generate     # Génère le client Prisma
npx prisma studio      # Interface web pour explorer les données
```

## 7. Environnement Docker

La configuration Docker (services, volumes, troubleshooting, déploiement production) est documentée dans le dossier DevOps :

- `docs/technique/devops/configuration-docker.md` — configuration dev et prod
- `docs/technique/devops/deploiement-continue.md` — pipeline GitLab CI/CD
- `docs/technique/devops/configuration-serveur.md` — configuration du serveur de production

**Commande de démarrage rapide :**

```bash
cd infra
docker compose -f docker-compose.dev.yml up -d
```

## 8. Conventions de code

### 8.1 Nommage

**JavaScript :**

- Variables et fonctions : `camelCase`
- Constantes : `UPPER_SNAKE_CASE`

**React :**

- Composants : `PascalCase`
- Fichiers composants : `ComponentName/ComponentName.jsx` + `ComponentName.module.css`
- Custom hooks : `useHookName`

**Fichiers et dossiers :**

- Dossiers : `kebab-case`
- Fichiers utilitaires : `camelCase.js`

### 8.2 Documentation

JSDoc obligatoire pour :

- Composants React exportés
- Custom hooks exportés
- Stores et contexts exportés

Configuration et validation : voir section 3.4 (ESLint)

### 8.3 Organisation des fichiers

**Frontend - Composants (Atomic Design) :**

- `atoms/` : éléments de base (boutons, inputs)
- `molecules/` : combinaisons simples (cards, filtres)
- `organisms/` : sections complètes

**Backend - Structure :**

- `config/` : configuration (env, database)
- `middleware/` : middleware Express
- `routes/` : définition des routes par ressource
- `utils/` : utilitaires (response, errors)

**Imports :**

1. Librairies externes (React, express, etc.)
2. Modules internes
3. Styles (frontend uniquement)

### 8.4 Gestion des styles

- CSS Modules : un fichier `.module.css` par composant
- Classes CSS : `camelCase`
- Variables CSS globales pour tokens de design (couleurs, espacements, rayons)

### 8.5 Gestion des états

- `useState` : états locaux simples
- Zustand : état global (panier, authentification, filtres)

## 9. Conventions Git

### 9.1 Commits sémantiques

Format : `type: message`
Types : feat, fix, docs, style, refactor, test, chore
Langue : français

Exemples :

```bash
feat: ajoute la carte recette
fix: corrige le calcul des portions
```

### 9.2 Branches GitFlow

- main : production
- develop : développement
- feature/nom-en-kebab-case : fonctionnalités

Exemples :

```bash
feature/liste-recettes
feature/creation-recette
```

## 10. Mise en route rapide

### 10.1 Installation locale (une fois)

```bash
# Backend
cd backend
npm install
cp .env.example .env

# Frontend
cd ../frontend
npm install
```

### 10.2 Lancer les services

```bash
cd infra
docker compose -f docker-compose.dev.yml up -d
```

Services disponibles:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- PostgreSQL: localhost:5432

### 10.3 Générer Prisma client

```bash
cd backend
npx prisma generate
```

Cela crée le dossier `prisma/generated/` avec le client Prisma (auto-généré à chaque changement de `prisma/schema.prisma`).

### 10.4 Développement

**Backend:**

```bash
npm run dev        # nodemon
npm run lint
npm test
```

**Frontend:**

```bash
npm run dev
npm run lint
```

**Database:**

```bash
npx prisma studio    # Interface web
psql postgresql://user:password@localhost:5432/cookly
```

---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
