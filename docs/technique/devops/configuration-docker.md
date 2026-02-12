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

**Date de création :** 12/12/2026 - T. KARCHER
**Date de modification :** 12/02/2026 - T.KARCHER  
**Matière :** Documentation  

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>


**Vue d'ensemble**

Mise en place d'un environnement de développement containerisé avec Docker Compose, composé de plusieurs services :

- Frontend : Application React (Vite)
- Backend : Api Express
- Base de données : PostgreSQL
- (Deprecated) Mock API : Serveur json-server simulant l'API REST

**Architecture**

```
project-cda/
|-- backend
|   |-- database/
|   |-- generated/
|   |-- logs/
|   |-- prisma/
|   |-- src/
|   |-- Dockerfile
|   |-- Dockerfile.prod
|-- docs/
|-- frontend/
|   |-- public/
|   |   |-- fonts
|   |   |-- logo
|   |   `-- favicon.svg
|   |-- src/
|   |-- Dockerfile
|   |-- Dockerfile.prod
|   |-- nginx.conf
|-- infra/
|   |-- docker-compose.dev.yml
|   `-- docker-compose.prod.yml
|-- mock-api/
|   |-- Dockerfile
|   |-- db.json
|   |-- package-lock.json
|   `-- package.json
`-- README.md
```
## 1. Configuration environement de dévelopement

### 1.1 Frontend

#### 1.1.1  Dockerfile

```dockerfile
# Basé sur alpine, image linux minimaliste de référence
FROM node:20-alpine

# Dossier dans lequel l'application sera chargée
WORKDIR /app

# Fichier à copier depuis le repo, dans la racine de l'image
COPY package.json package-lock.json ./

# Installation des dépendances depuis le package-lock.json (stabilité de versions)
RUN npm ci

# Copie de tous les autres fichiers (non soumis aux dépendances et hors .dockerignore)
COPY . .

# Port à ouvrir
EXPOSE 5173

# Commandes à run une fois le reste fini
CMD ["npm", "run", "dev", "--", "--host"]
```

#### 1.1.2  .dockerignore

```bash
node_modules
dist
.git
.env
.vscode
*.log
```

### 1.2 Backend

#### 1.2.1 Dockerfile

```dockerfile
# Basé sur alpine, image linux minimaliste de référence
FROM node:20-alpine

# Dossier dans lequel l'application sera chargée
WORKDIR /app

# Fichier à copier depuis le repo, dans la racine de l'image
COPY package.json package-lock.json ./

# Installation des dépendances depuis le package-lock.json (stabilité de versions)
RUN npm ci

# Copie de tous les autres fichiers (non soumis aux dépendances et hors .dockerignore)
COPY . .

# Génération du client Prisma depuis le schéma (prisma/schema.prisma)
RUN npx prisma generate

# Port à ouvrir
EXPOSE 5000

# Commandes à run une fois le reste fini
# La configuration (section script) dans le package.json définit dev comme :
# tsx --watch src/app.js
# tsx pour la compatibilité prisma et --watch pour hot reload
CMD ["npm", "run", "dev"]
```

#### 1.2.2 .dockerignore

```bash 
node_modules
.git
.gitignore
*.md
.env
*.log
```

### 1.3 (Deprecated) Mock API

#### 1.3.1  Dockerfile

```
FROM node:20-alpine

WORKDIR /app

COPY package.json .

RUN npm install

COPY db.json .

EXPOSE 3000

CMD ["npx", "json-server", "db.json", "--host", "0.0.0.0"]
```

#### 1.3.2 .dockerignore
```
node_modules
.git
```
#### 1.3.3 Mock API - package.json
```
{
  "dependencies": {
    "json-server": "^1.0.0-beta.3"
  }
}
```
### 1.4 Orchestration - docker-compose.dev.yml
``` yaml
# Nom du projet Docker, facilite l'identification en dev
name: cookly-local

# Ensemble des services à mettre en place
services:

  # --- INFRASTRUCTURE ---

  # PostgreSQL database
  postgres:
    # Image officielle, basée sur Alpine
    image: postgres:17-alpine
    # Mapping du port postgres par défaut sur le même port en local
    # Confort dev pour utiliser d'éventuels outils externes
    ports:
      - "5432:5432"
    # Insertion de variables d'environnement non sécurisées pour dev
    environment:
      POSTGRES_USER: cookly
      POSTGRES_PASSWORD: password
      POSTGRES_DB: cookly
    volumes:
      # Volume nommé pour persister les données entre les redémarrages
      - postgres-data:/var/lib/postgresql/data
      # Mapping des fichiers sql dans le dossier d'initialisation de postgres
      # Executés automatiquement au premier lancement (ordre alphabétique → préfixes 01, 02)
      - ../backend/database/database_schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ../backend/database/database_seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
    networks:
      - cookly-network
    # Vérification de santé : le backend attend que postgres soit prêt avant de démarrer
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cookly"]
      interval: 5s
      timeout: 5s
      retries: 5

  # Piège SMTP pour le développement — intercepte tous les mails sans les envoyer
  mailpit:
    image: axllent/mailpit:latest
    container_name: cookly-mailpit
    ports:
      # Port SMTP — le backend envoie ses mails ici
      - "1025:1025"
      # Interface web pour consulter les mails interceptés
      - "8025:8025"
    networks:
      - cookly-network

  # --- APPLICATION ---

  # Service pour le backend Express
  backend:
    build:
      # Définition du dossier d'origine du Dockerfile
      context: ../backend
      dockerfile: Dockerfile
    # Mapping de port pour avoir accès à l'API localement
    ports:
      - "5000:5000"
    volumes:
      # Montage du code source pour le hot reload en dev
      - ../backend:/app
      # Volume nommé pour les node_modules — empêche le montage local
      # d'écraser les dépendances installées dans le conteneur
      - backend-node_modules:/app/node_modules
    # Injection des variables d'environnement depuis le .env du backend
    env_file:
      - ../backend/.env
    networks:
      - cookly-network
    # Le backend a besoin de postgres ET mailpit pour fonctionner
    depends_on:
      postgres:
        # Attend que le healthcheck postgres passe (base prête)
        condition: service_healthy
      mailpit:
        # Attend juste que le conteneur soit lancé (pas de healthcheck)
        condition: service_started

  # Service pour le frontend React (Vite)
  frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    volumes:
      # Montage du code source pour le hot reload en dev
      - ../frontend:/app
      # Même principe que le backend : isolation des node_modules
      - react-node_modules:/app/node_modules
    environment:
      # URL de l'API injectée dans Vite au runtime
      # Pointe vers le backend local (pas le mock-api)
      - VITE_API_URL=http://localhost:5000/api
    networks:
      - cookly-network
    depends_on:
      - backend

  # --- DEPRECATED (archivé pour le projet d'étude) ---

  # (Deprecated) Mock API — remplacé par le vrai backend Express
  mock-api:
    build:
      context: ../mock-api
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    volumes:
      - ../mock-api:/app
      - mock-api-node_modules:/app/node_modules
    networks:
      - cookly-network

# Volumes nommés — persistés sur le disque Docker entre les redémarrages
# Les volumes node_modules isolent les dépendances installées dans chaque conteneur
volumes:
  react-node_modules:
  mock-api-node_modules:
  backend-node_modules:
  # Seul volume contenant des données persistantes (la base de données)
  postgres-data:

# Réseau bridge dédié — permet aux services de communiquer entre eux par leur nom
# (ex: le backend accède à postgres via "postgres:5432", pas via une IP)
networks:
  cookly-network:
    driver: bridge

```

## 2. Configuration de l'environnement de production

###  2.1 Frontend

#### 2.1.1 Dockerfile

```dockerfile
 # --- Stage 1 : Build de l'application React ---                                                                                                                                                             
  # "AS builder" permet de nommer ce stage pour y faire référence plus tard
  FROM node:20-alpine AS builder                                                                                                                                                                           
  WORKDIR /app

# Installation des dépendances depuis le package-lock.json (stabilité de versions)
  COPY package.json package-lock.json ./
  RUN npm ci

  # Copie du code source
  COPY . .

  # Variable d'API injectée au moment du build
  # Vite remplace les import.meta.env.VITE_API_URL dans le bundle JS final
  # /api est relatif : en prod, nginx proxifie /api/ vers le backend sur le même domaine
  ARG VITE_API_URL=/api
  ENV VITE_API_URL=$VITE_API_URL

  # Génération du bundle optimisé (HTML, JS, CSS minifiés dans /app/dist)
  RUN npm run build

  # --- Stage 2 : Image de production ---
  # Seul le résultat du build est copié — node_modules, src, etc. sont jetés
  # L'image finale ne contient que nginx + les fichiers statiques
  FROM nginx:alpine

  # Récupération du dossier dist depuis le stage "builder"
  COPY --from=builder /app/dist /usr/share/nginx/html

  # Configuration nginx : routing SPA + reverse proxy /api/ vers le backend
  COPY nginx.conf /etc/nginx/conf.d/default.conf

  EXPOSE 80
  CMD ["nginx", "-g", "daemon off;"]
```

#### 2.1.2 .dockerignore

Inchangé

### 2.2 Backend

#### 2.2.1 Dockerfile 

```dockerfile
  # Image de base Alpine
  FROM node:20-alpine

  WORKDIR /app

	# Installation des dépendances depuis le package-lock.json (stabilité de versions)
  COPY package.json package-lock.json ./
  RUN npm ci

  # Copie du code source
  COPY . .

  # Génération du client Prisma depuis le schéma
  RUN npx prisma generate

  # Suppression des dépendances de développement pour alléger l'image
  # tsx est réinstallé globalement car il est nécessaire au runtime
  # mais fait partie des devDependencies
  RUN npm prune --omit=dev && npm install -g tsx

  EXPOSE 5000

  # Lancement du serveur avec tsx (nécessaire pour la compatibilité Prisma)
  CMD ["tsx", "src/app.js"]
```



#### 2.2.1 .dockerignore

Inchangé

### 2.3 Orchestration

```yaml
# Nom du projet Docker en production
name: cookly-prod

services:
  # --- INFRASTRUCTURE ---

  # Base de données PostgreSQL
  postgres:
    image: postgres:17-alpine
    # Redémarrage automatique sauf arrêt manuel (survit aux crashs et reboots serveur)
    restart: unless-stopped
    # Variables injectées depuis le .env généré par le CI sur le serveur
    # Syntaxe ${VAR} : Docker Compose substitue les valeurs depuis le fichier .env
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      # Volume nommé pour persister les données entre les redémarrages
      - postgres-data:/var/lib/postgresql/data
      # Fichiers SQL d'initialisation — chemins relatifs au dossier ~/cookly/ sur le serveur
      # (copiés par le CI via scp avant le docker compose up)
      - ./database/database_schema.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./database/database_seed.sql:/docker-entrypoint-initdb.d/02-seed.sql
    networks:
      - cookly-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      # Intervalle plus long qu'en dev (10s vs 5s) — moins de pression en prod
      interval: 10s
      timeout: 5s
      retries: 5

  # --- APPLICATION ---

  # Backend Express — image pré-construite par le CI
  backend:
    # Image tirée depuis le registre GitLab (construite par le stage build du CI)
    image: registry.gitlab.com/kitadeve/projet-cda/backend:latest
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: 5000
      # DATABASE_URL construite dynamiquement depuis les variables du .env
      # "postgres" est le nom du service Docker, résolu via le réseau interne
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}
      # Secrets injectés depuis le .env
      JWT_SECRET: ${JWT_SECRET}
      # Syntaxe ${VAR:-default} : utilise la valeur du .env, ou la valeur par défaut si absente
      JWT_EXPIRE: ${JWT_EXPIRE:-1h}
      REFRESH_TOKEN_EXPIRE: ${REFRESH_TOKEN_EXPIRE:-7d}
      # Domaine de production — utilisé pour CORS et les liens dans les mails
      ALLOWED_ORIGINS: https://cookly.karcherthomas.com
      FRONTEND_URL: https://cookly.karcherthomas.com
      LOG_LEVEL: info
    # Pas de port exposé — le backend est accessible uniquement via le réseau Docker interne
    # Le frontend (nginx) proxifie /api/ vers backend:5000
    networks:
      - cookly-network
    depends_on:
      postgres:
        condition: service_healthy

  # Frontend React — image pré-construite par le CI (nginx + fichiers statiques)
  frontend:
    image: registry.gitlab.com/kitadeve/projet-cda/frontend:latest
    restart: unless-stopped
    ports:
      # 127.0.0.1 : accessible uniquement depuis le serveur lui-même (pas depuis internet)
      # Le nginx hôte (SSL) proxifie le trafic externe vers ce port
      - "127.0.0.1:8090:80"
    networks:
      - cookly-network
    depends_on:
      - backend

# Volume persistant pour la base de données
volumes:
  postgres-data:

# Réseau bridge dédié — communication inter-services par nom
networks:
  cookly-network:
    driver: bridge
```

## 3. Commandes d'utilisation pour développement

Les commandes suivantes sont à lancer depuis le dossier infra/

### 3.1 Démarrage d'environnement

```bash
# Depuis la racine du projet
docker compose -f infra/docker-compose.dev.yml up

# En arrière-plan
docker compose -f infra/docker-compose.dev.yml up -d
```
### 3.2 Arrêt d'environnement
```
docker compose -f infra/docker-compose.dev.yml down
```
### 3.3 Consultation des logs
```bash
# Tous les services
docker compose -f infra/docker-compose.dev.yml logs

# Un service spécifique
docker compose -f infra/docker-compose.dev.yml logs frontend
docker compose -f infra/docker-compose.dev.yml logs backend
docker compose -f infra/docker-compose.dev.yml logs postgres
```
### 3.4 Vérification du statut
```bash
docker compose ps
```

### 3.5 Troubleshooting

```bash
#1. Redémarrage Doux
docker compose -f infra/docker-compose.dev.yml restart

# 2. Reconstruire les Images (no-cache)
docker compose -f infra/docker-compose.dev.yml build --no-cache

# 3. Reconstruire & Redémarrer (reconstruit les images, récréé les conteneurs)
docker compose -f infra/docker-compose.dev.yml up -d --build --no-cache

# 4. Supprimer Conteneurs + Volumes, Reconstruction Complète (garde les images)
docker compose -f infra/docker-compose.dev.yml down -v && docker compose -f infra/docker-compose.dev.yml up -d --build --no-cache

# 5. Option Nucléaire (supprime TOUT ce qui est lié au projet)
docker compose -f infra/docker-compose.dev.yml down -v && docker compose -f infra/docker-compose.dev.yml build --no-cache --force-rm && docker compose -f infra/docker-compose.dev.yml up -d
```

## 4. Points d'accés
- Frontend : http://localhost:5173
- Backend : http://Localhost:5000
- (depracted) Mock API : http://localhost:3000
- (deprecated) Exemple de route API : http://localhost:3000/recipes

## 5. Fonctionnalités

### 5.1 Hot Reload
Les modifications du code source sont automatiquement détectées et l'application se recharge sans nécessiter de rebuild du conteneur, grâce aux volumes montés.

### 5.2 Isolation
Chaque développeur dispose exactement du même environnement, éliminant les problèmes de "ça marche sur ma machine".

### 5.3 Cohérence
Les versions de Node.js et des dépendances sont identiques pour tous les membres de l'équipe.

**Avantages pour le développement**

- Standardisation : Environnement identique pour tous les développeurs
- Rapidité : Pas besoin d'installer Node.js, PostgreSQL localement
- Modularité : Chaque service est isolé et peut être démarré indépendamment
- Réversibilité : Suppression propre avec docker compose down
- Évolutivité : Facilité d'ajout de nouveaux services (backend Node.js, PostgreSQL)

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*