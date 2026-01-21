# Cookly

Application batch cooking.

## Quick start

Récupérer le dépôt

```bash
git clone https://gitlab.com/kitadeve/projet-cda.git
# ou version SSH
git clone git@gitlab.com:kitadeve/projet-cda.git
```

Installer les dépendances :

```bash
cd backend
npm install
cp .env.example .env

cd ../frontend
npm install
```

Tout démarrer :

```bash
cd ../infra
docker compose -f docker-compose.dev.yml up -d
```

Accèss:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- PostgreSQL: localhost:5432

Generer Prisma client:

```bash
cd backend
npx prisma generate
```

Voir [Configuration de l'environnement de travail](./docs/technique/configuration-environnement-de-travail.md) pour plus d'informations.

## Troubleshooting

En cas de problème après modification de la configuration, essayez les commandes suiovantes (de la moins déstructrice à laplus destructrice):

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
docker compose -f infra/docker-compose.dev.yml down -v && docker compose -f infra/docker-compose.dev.yml build --no-cache --force-rm && docker compose -f
 infra/docker-compose.dev.yml up -d
```
