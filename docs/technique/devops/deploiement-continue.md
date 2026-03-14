---
title: Déploiement Continue - Application Batch Cooking
author: T. KARCHER
creator: Typora inc.
subject: Documentation
header:
footer: Déploiement Continue - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Déploiement Continue

---

**Date de création :** 12/02/2026 - T. KARCHER
**Date de modification :** 14/03/2026 - T. KARCHER
**Matière :** Documentation

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Mise en place sur GitLab

### 1.1 Ajout des variables d'environnements

Ci-dessous, un ensemble de captures pour visualiser le chemin pour accèder aux options d'ajout de variables d'environnement.

<img src="./assets/Screenshot 2026-02-12 at 14.06.52.png" alt="Screenshot 2026-02-12 at 14.06.52" style="zoom: 33%;" />

<img src="./assets/image-20260212141223317.png" alt="image-20260212141223317" style="zoom:33%;" />

<img src="./assets/image-20260212141331952.png" alt="image-20260212141331952" style="zoom: 50%;" />

<img src="./assets/image-20260212141446292.png" alt="image-20260212141446292" style="zoom:33%;" />

Il y a un problème concernant la sécurité, notamment de ma clef SSH. La seule manière de l'intégrer aux variables et en utilisant l'option visible (à cause des espaces et tirest dans le formatage de la clef privée). N'importe qui ayant accès au projet a donc accès à la clef... Il s'agit de mon propre serveur privé, je choisi donc de prendre le risque en attendant une meilleure solution. (Celle-ci est documentée sur la documentation GitLab).

## 2. Fichier de configuration du pipeline

```yaml
# Définition des étapes du pipeline (exécutées dans l'ordre)
stages:
  - build
  - deploy
  - smoke
  
# Variables globales — raccourcis pour les noms d'images dans le registre GitLab
# $CI_REGISTRY_IMAGE est fourni automatiquement par GitLab (ex: registry.gitlab.com/kitadeve/projet-cda)
variables:
  FRONTEND_IMAGE: $CI_REGISTRY_IMAGE/frontend
  BACKEND_IMAGE: $CI_REGISTRY_IMAGE/backend

# ──────────────────────────────────────────────
# BUILD — Construction des images Docker
# ──────────────────────────────────────────────

build-frontend:
  stage: build
  # Image Docker-in-Docker : permet de lancer des commandes docker dans le runner CI
  image: docker:24
  services:
    # Service DinD nécessaire pour que le runner puisse construire des images
    - docker:24-dind
  script:
    # Connexion au registre GitLab (variables CI_REGISTRY_* fournies automatiquement)
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    # Construction de l'image avec deux tags :
    # - latest : utilisé par docker compose pull en production
    # - $CI_COMMIT_SHORT_SHA : hash court du commit git, permet le rollback vers une version précise
    - docker build -f frontend/Dockerfile.prod -t $FRONTEND_IMAGE:latest -t $FRONTEND_IMAGE:$CI_COMMIT_SHORT_SHA frontend/
    # Push des deux tags vers le registre
    - docker push $FRONTEND_IMAGE:latest
    - docker push $FRONTEND_IMAGE:$CI_COMMIT_SHORT_SHA
  # Déclenché uniquement sur push vers main
  only:
    - main

build-backend:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    # Même principe : deux tags pour le suivi et le rollback
    - docker build -f backend/Dockerfile.prod -t $BACKEND_IMAGE:latest -t $BACKEND_IMAGE:$CI_COMMIT_SHORT_SHA backend/
    - docker push $BACKEND_IMAGE:latest
    - docker push $BACKEND_IMAGE:$CI_COMMIT_SHORT_SHA
  only:
    - main

# ──────────────────────────────────────────────
# DEPLOY — Déploiement sur le serveur de production
# ──────────────────────────────────────────────

deploy-production:
  stage: deploy
  # Alpine léger — on a juste besoin de SSH et SCP
  image: alpine:latest
  before_script:
    - apk add --no-cache openssh-client
    # Démarrage de l'agent SSH
    - eval $(ssh-agent -s)
    # Chargement de la clé privée depuis la variable CI (type: Variable, visible)
    # tr -d '\r' supprime les retours chariot Windows si présents
    - echo "$SSH_PRIVATE_KEY" | tr -d '\r' > /tmp/ssh_key
    - chmod 400 /tmp/ssh_key
    - ssh-add /tmp/ssh_key
    - rm /tmp/ssh_key
    # Enregistrement de l'empreinte du serveur pour éviter le prompt de vérification
    - mkdir -p ~/.ssh
    - ssh-keyscan -p 47832 141.227.165.114 >> ~/.ssh/known_hosts
  script:
    # Création du dossier de déploiement sur le serveur
    - ssh -p 47832 thomas@141.227.165.114 "mkdir -p /opt/cookly/database"

    # Copie du fichier compose et des scripts SQL d'initialisation
    - scp -P 47832 infra/docker-compose.prod.yml thomas@141.227.165.114:/opt/cookly/docker-compose.yml
    - scp -P 47832 backend/database/database_schema.sql thomas@141.227.165.114:/opt/cookly/database/
    - scp -P 47832 backend/database/database_seed.sql thomas@141.227.165.114:/opt/cookly/database/

    # Génération du .env de production depuis les variables CI/CD GitLab
    # Ce fichier est utilisé par docker-compose.prod.yml pour la substitution ${VAR}
    - echo "POSTGRES_USER=${POSTGRES_USER}" > /tmp/cookly.env
    - echo "POSTGRES_PASSWORD=${POSTGRES_PASSWORD}" >> /tmp/cookly.env
    - echo "POSTGRES_DB=${POSTGRES_DB}" >> /tmp/cookly.env
    - echo "JWT_SECRET=${JWT_SECRET}" >> /tmp/cookly.env
    - echo "JWT_EXPIRE=${JWT_EXPIRE}" >> /tmp/cookly.env
    - echo "REFRESH_TOKEN_EXPIRE=${REFRESH_TOKEN_EXPIRE}" >> /tmp/cookly.env
    - scp -P 47832 /tmp/cookly.env thomas@141.227.165.114:/opt/cookly/.env

    # Connexion au registre, pull des nouvelles images, redémarrage des conteneurs
    # --force-recreate : recrée les conteneurs même si la config n'a pas changé
    # --remove-orphans : supprime les conteneurs de services retirés du compose
    - ssh -p 47832 thomas@141.227.165.114 "cd /opt/cookly && docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY && docker compose pull && docker compose up -d --force-recreate
--remove-orphans"
  only:
    - main

# ──────────────────────────────────────────────
# SMOKE TEST — Vérification post-déploiement
# ──────────────────────────────────────────────

smoke-test:
  stage: smoke
  # Alpine léger avec curl pour les requêtes HTTP
  image: alpine:latest
  before_script:
    - apk add --no-cache curl
  script:
    # Attendre que les conteneurs soient prêts (délai de démarrage)
    - sleep 15
    # Vérification que l'API répond correctement
    # GET /api/health retourne 200 si le serveur Express est up et la DB accessible
    - curl --fail --silent --show-error https://cookly.thomas-karcher.fr/api/health
    # Vérification que le frontend est servi par Nginx
    - curl --fail --silent --show-error --output /dev/null https://cookly.thomas-karcher.fr
  only:
    - main

```



---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
