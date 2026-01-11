---
title: Configuration Docker - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Configuration Docker - Projet CDA - Page ${pageNo} / ${totalPages}
---


# Configuration Docker

---

**Date de création :** 12/12 - T. KARCHER
**Date de modification :** 12/12 - T.KARCHER  
**Matière :** Documentation  

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>


**Vue d'ensemble**

Mise en place d'un environnement de développement containerisé avec Docker Compose, composé de deux services :

- Frontend : Application React (Vite)
- Mock API : Serveur json-server simulant l'API REST

**Architecture**

```
projet-cda/
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── src/
│
├── mock-api/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── db.json
│
└── infra/
    └── docker-compose.dev.yml
```
## 1. Configuration environement de dévelopement

### 1.1 Frontend - Dockerfile
```
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
```

### 1.2 Frontend - .dockerignore
```
node_modules
dist
.git
.env
.vscode
*.log
```
### 1.3 Mock API - Dockerfile
```
FROM node:20-alpine

WORKDIR /app

COPY package.json .

RUN npm install

COPY db.json .

EXPOSE 3000

CMD ["npx", "json-server", "db.json", "--host", "0.0.0.0"]
```

### 1.4 Mock API - .dockerignore
```
node_modules
.git
```
### 1.5 Mock API - package.json
```
{
  "dependencies": {
    "json-server": "^1.0.0-beta.3"
  }
}
```
### 1.6 Orchestration - docker-compose.dev.yml
``` 
services:
  mock-api:
    build:
      context: ../mock-api
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    volumes:
      - ../mock-api/db.json:/app/db.json

  frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    volumes:
      - ../frontend/src:/app/src
      - ../frontend/public:/app/public
      - ../frontend/index.html:/app/index.html
      - ../frontend/vite.config.js:/app/vite.config.js
    environment:
      - VITE_API_URL=http://localhost:3000
    depends_on:
      - mock-api
```
## 2. Commandes d'utilisation
Les commandes suivantes sont à lancer depuis le dossier infra/
### 2.1 Démarrage d'environnement
```
# Depuis le dossier /infra/
docker compose up --build

# En arrière-plan
docker compose up -d --build
```
### 2.2 Arrêt d'environnement
```
docker compose down
```
### 2.3 Consultation des logs
```
# Tous les services
docker compose logs -f

# Un service spécifique
docker compose logs -f frontend
docker compose logs -f mock-api
```
### 2.4 Vérification du statut
```
docker compose ps
```
## 3. Points d'accés
- Frontend : http://localhost:5173
- Mock API : http://localhost:3000
- Exemple de route API : http://localhost:3000/recipes

## 4. Fonctionnalités
### 4.1 Hot Reload
Les modifications du code source sont automatiquement détectées et l'application se recharge sans nécessiter de rebuild du conteneur, grâce aux volumes montés.
### 4.2 Isolation
Chaque développeur dispose exactement du même environnement, éliminant les problèmes de "ça marche sur ma machine".
### 4.3Cohérence
Les versions de Node.js et des dépendances sont identiques pour tous les membres de l'équipe.

**Avantages pour le développement**

- Standardisation : Environnement identique pour tous les développeurs
- Rapidité : Pas besoin d'installer Node.js, PostgreSQL localement
- Modularité : Chaque service est isolé et peut être démarré indépendamment
- Réversibilité : Suppression propre avec docker compose down
- Évolutivité : Facilité d'ajout de nouveaux services (backend Node.js, PostgreSQL)

Prochaines étapes
Cette configuration sera étendue pour inclure :

- Le backend Node.js/Express
- La base de données PostgreSQL
- L'environnement de test
- L'environnement de production

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*