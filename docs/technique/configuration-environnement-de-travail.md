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
**Date de modification :** 10/01/2026 - T. KARCHER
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
- lucid-react 0.562.0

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
 * @param {Object} props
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

À compléter

## 6. Base de données PostgreSQL

À compléter

## 7. Environnement Docker

### 7.1 Services

- frontend : React + Vite (port 5173)
- mock-api : json-server (port 3000)

### 7.2 Commandes

```bash
cd infra
docker compose -f docker-compose.dev.yml up -d      # Démarre les services
docker compose -f docker-compose.dev.yml down       # Arrête les services
docker compose -f docker-compose.dev.yml logs -f	# Logs en direct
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

**Composants (Atomic Design) :**
- `atoms/` : éléments de base (boutons, inputs)
- `molecules/` : combinaisons simples (cards, filtres)
- `organisms/` : sections complètes

**Imports :**
1. Librairies externes (React, react-router-dom)
2. Composants et hooks internes
3. Styles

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

1. Cloner le repo
2. `cd infra && docker compose -f docker-compose.dev.yml up -d`
3. Accéder à http://localhost:5173
4. L'API mock tourne sur http://localhost:3000

---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
