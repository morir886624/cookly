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
├── mock-api/				# API simulée pour développement frontend - temporaire
├── infra/          # Configuration pour l'environnement de dévelopement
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

**Prettier** :

- Formatage automatique du code
- Règles : guillemets simples, point-virgules, indentation 2 espaces
- Intégré à ESLint pour éviter les conflits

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
docker compose -f docker-compose.dev.yml down			  # Arrête les services
docker compose -f docker-compose.dev.yml logs -f		# Logs en direct
```

## 8. Conventions Git

### 8.1 Commits sémantiques

Format : `type: message`
Types : feat, fix, docs, style, refactor, test, chore
Langue : français

Exemples :

```bash
feat: ajoute la carte recette
fix: corrige le calcul des portions
```

### 8.2 Branches GitFlow

- main : production
- develop : développement
- feature/nom-en-kebab-case : fonctionnalités

Exemples :

```bash
feature/liste-recettes
feature/creation-recette
```

## 9. Mise en route rapide

1. Cloner le repo
2. `cd infra && docker compose -f docker-compose.dev.yml up -d`
3. Accéder à http://localhost:5173
4. L'API mock tourne sur http://localhost:3000

---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
