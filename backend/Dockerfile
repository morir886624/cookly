# Basé sur alpine, image linux minimaliste de référence
FROM node:20-alpine

# Dossier dans lequel l'aplication sera chargée
WORKDIR /app

# Fichier à copier depuis le repo, dans la racine de l'image
COPY package.json package-lock.json ./

# Installation des dépendance depuis le package-lock.json (stabilité de versions)
RUN npm ci

# Copie de tout les autres fichiers (non soumis aux dépendances et hors .dockerignore)
COPY . .

# Génération des fichiers prisma depuis le model
RUN npx prisma generate

# Port à ouvrir
EXPOSE 5000

# Commandes à run une fois le reste fini
CMD ["npm", "run", "dev"]