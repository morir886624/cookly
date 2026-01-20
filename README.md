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
