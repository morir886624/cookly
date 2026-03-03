---
title: Scécifications API REST - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Scécifications API REST - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Spécifications API REST Cookly

---

**Date de création :** 04/01/2025 - T. KARCHER
**Date de modification :** 03/03/2026 - T. KARCHER
**Matière :** Documentation

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Vue d'ensemble

**URL de base :** `https://cookly.com/api`
**Environnement de développement :** `http://localhost:5173/api`
**Format :** JSON  
**Authentification :** JWT (JSON Web Token)

### 1.1 Headers requis

#### 1.1.1 Pour toutes les requêtes

```http
Content-Type: application/json
```

#### 1.1.2 Pour les routes protégées

```http
Content-Type: application/json
Authorization: Bearer {token}
```

#### 1.1.3 Pour les uploads de fichiers

```http
Content-Type: multipart/form-data
Authorization: Bearer {token}
```

### 1.2 CORS

Le serveur doit autoriser les requêtes depuis le frontend React.
Configuration CORS requise :

- Origin : `https://cookly.com`
- Environnement de développement : `http://localhost:5173`
- Methods : `GET, POST, PUT, PATCH, DELETE, OPTIONS`
- Headers : `Origin, X-Requested-With, Content-Type, Accept, Authorization`

### 1.3 Authentification

L'API utilise des tokens JWT pour sécuriser les endpoints.

#### 1.3.1 Format du token JWT

```json
{
  "userId": 1,
  "role": "user",
  "iat": 1704297600,
  "exp": 1704301200
}
```

**Durée de validité :** 1 heure
**Refresh token** : 7 jours

#### 1.3.2 Utilisation du token

Le token doit être inclut dans l'en-tête `Authorization` avec le préfixe `Bearer` :

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 1.3.3 Renouvellement du token

Le token est renouvelable via l'endpoint `POST /auth/refresh` en fournissant le refresh token.

### 2. Codes HTTP

| Code | Statut                | Quand l'utiliser                           |
| ---- | --------------------- | ------------------------------------------ |
| 200  | OK                    | Requête réussie (GET, PUT, PATCH)          |
| 201  | Created               | Ressource créée avec succès (POST)         |
| 204  | No content            | Suppression réussie (DELETE)               |
| 400  | Bad Request           | Données invalides ou malformées            |
| 401  | Unauthorized          | Authentification requise ou token invalide |
| 403  | Forbidden             | Accès interdit                             |
| 404  | Not Found             | Ressource introuvable                      |
| 409  | Conflict              | Ressource dupliquée                        |
| 422  | Unprocessable Entity  | Validation métier échouée                  |
| 429  | Too Many Requests     | Rate limit dépassée                        |
| 500  | Internal Server Error | Erreur serveur                             |

## 3. Format des erreurs

Toutes les erreurs renvoient un objet JSON avec la structure suivante :

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Description de l'erreur en français"
  }
}
```

**Codes d'erreurs courants :**

- `EMAIL_ALREADY_EXISTS` - Email déjà utilisé
- `INVALID_CREDENTIALS` - Email ou mot de passe incorrect
- `WEAK_PASSWORD` - Mot de passe trop faible
- `INVALID_TOKEN` - Token invalide ou expiré
- `UNAUTHORIZED` - Authentification requise
- `FORBIDDEN` - Permissions insuffisantes
- `NOT_FOUND` - Ressource introuvable
- `VALIDATION_ERROR` - Données invalides

## 4. API routes

### 4.1 Authentification

#### 4.1.1 Must have

| Verbe | Point d'accès         | Request body                             | Response type                                                                            | Code d'état   | Fonction                                                                                                  |
| ----- | --------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------- |
| POST  | /auth/register        | `{ email: string, password: string }`    | `{ success: true }`                                                                      | 201, 400, 409 | Inscription d'un nouvel utilisateur, génération d'un token email, envoi du lien de vérification.          |
| POST  | /auth/login           | `{ email: string, password: string}`     | `{ token: string, refreshToken: string }`                                                | 200, 401      | Connexion et génération de tokens JWT. Email doit être vérifié. Appeler `/auth/me` pour les données user. |
| GET   | /auth/me              | -                                        | `{ userId: number, email: string, avatarUrl: string, pseudonyme: string, role: string }` | 200, 401      | Récupération des données de l'utilisateur authentifié. Protégé par Authorization header.                  |
| GET   | /auth/verify-email    | Query: `?token=<token>`                  | `{ accessToken: string, refreshToken: string }`                                          | 200, 400, 401 | Vérification d'email avec lien de confirmation. Retourne tokens pour auto-connexion.                      |
| POST  | /auth/forgot-password | `{ email: string }`                      | `{ message: string }`                                                                    | 200, 400      | Demande de réinitialisation de mot de passe via email.                                                    |
| POST  | /auth/reset-password  | `{ token: string, newPassword: string }` | `{ message: string }`                                                                    | 200, 400      | Définition d'un nouveau mot de passe avec validation du token temporaire.                                 |

#### 4.1.2 Could have

**Note :** Ces endpoints nécessitent une table `refresh_tokens` en base de données.

| Verbe | Point d'accès | Request body               | Response type                             | Code d'état   | Fonction                                                           |
| ----- | ------------- | -------------------------- | ----------------------------------------- | ------------- | ------------------------------------------------------------------ |
| POST  | /auth/logout  | `{ refreshToken: string }` | -                                         | 204           | Déconnexion et invalidation du refresh token côté serveur          |
| POST  | /auth/refresh | `{ refreshToken: string }` | `{ token: string, refreshToken: string }` | 200, 400, 401 | Génération d'un nouveau access token et rotation du refresh token. |

#### 4.1.3 Notes techniques

**Choix de codes HTTP :**

- **404 volontairement évité** : Pour des raisons de sécurité, on renvoie toujours 401 pour les erreurs d'authentification (même si l'email n'existe pas), afin d'éviter l'énumération des comptes.
- **204** : Utilisé pour logout car aucune donnée n'est renvoyée (déconnexion sans message).

**Refresh token :** Rotation automatique (ancien token invalidé). Stockage en BDD pour invalidation au logout.

**Username auto-généré :**

- Lors de l'inscription, le username est généré automatiquement à partir de l'adresse email (partie avant @).
- L'utilisateur peut le modifier ultérieurement via `PATCH /users/:id`.

**Protection anti-spam :**

- Un rate limiting (code 429) devrait être implémenté sur `/auth/login` et `/auth/forgot-password` pour prévenir les attaques par force brute (ex: max 5 tentatives par 15 minutes par IP).

**Envoi d'emails :**

- Les endpoints `/auth/forgot-password`, `/auth/reset-password` et `/auth/register` nécessitent la configuration d'un service SMTP (Nodemailer + Mailpit par exemple pour dev).

### 4.2 Users

| Verbe  | Point d'accès                     | Request body                                   | Response type                                                                                                          | Code d'état             | Fonction                                                                                                |
| ------ | --------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| GET    | /users/:id                        | -                                              | `{ userId: number, email: string, username: string, role: string, avatarUrl: string, createdAt: date }`                | 200, 401, 403, 404      | Récupérer le profil d'un utilisateur (ownership requis ou admin).                                       |
| PATCH  | /users/:id                        | `{ pseudonyme: string, email:string }`         | `{ message: string }`                                                                                                  | 200, 400, 401, 403, 409 | Modification du profil utilisateur (ownership requis).                                                  |
| DELETE | /users/:id                        | `{ confirmPassword: string }`                  | -                                                                                                                      | 204, 400, 401, 403      | Suppression du compte utilisateur et anonymisation des données (RGPD).                                  |
| PUT    | /users/:id/password               | `{ oldPassword: string, newPassword: string }` | `{ message: string }`                                                                                                  | 200, 400, 401, 403      | Modification du mot de passe utilisateur (ownership requis).                                            |
| PUT    | /users/:id/avatar                 | `{ avatar: file }`                             | `{ message: string, avatarUrl: string }`                                                                               | 200, 400, 401, 403      | Upload et mise à jour de la photo de profil (max 2 Mo, formats JPG/PNG/WebP).                           |
| GET    | /users/:id/favorites              | -                                              | `{ recipes: array }`                                                                                                   | 200, 401, 403           | Liste des recettes favorites de l'utilisateur (ownership requis).                                       |
| POST   | /users/:id/favorites              | `{recipeId: number}`                           | `{ message: string, favoritesCount: number }`                                                                          | 201, 400, 401, 403, 409 | Ajout d'une recette aux favoris (ownership requis).                                                     |
| DELETE | /users/:id/favorites/:recipeId    | -                                              | -                                                                                                                      | 204, 401, 403, 404      | Retrait d'une recette des favoris (ownership requis).                                                   |
| GET    | /users/:id/preferences            | -                                              | `{ defaultServings: number }`                                                                                          | 200, 401, 403           | Récupération des préférences utilisateur (ownership requis).                                            |
| PATCH  | /users/:id/preferences            | `{ defaultServings: number }`                  | `{ message: string }`                                                                                                  | 200, 400, 401, 403      | Modification des préférences utilisateur (ownership requis)                                             |
| GET    | /users/:id/stats                  | -                                              | `{ recipesCreated: number, recipesByStatus: object, favoritesCount: number, reviewsGiven: number, memberSince: date }` | 200, 401, 403           | Récupération des statistiques utilisateur (ownership requis).                                           |
| GET    | /users/:id/recipes                | -                                              | `{ recipes: array }`                                                                                                   | 200, 401, 403           | Liste de toutes les recettes de l'utilisateur, filtrable par statut via query params (?status=published |
| GET    | /users/:id/notifications          | -                                              | `{ notifications: array }`                                                                                             | 200, 401, 403           | Liste des notifications de l'utilisateur (ownership requis).                                            |
| GET    | /users/:id/notifications/unread   | -                                              | `{ count: number }`                                                                                                    | 200, 401, 403           | Nombre de notifications non lues pour le badge UI (ownership requis).                                   |
| PATCH  | /users/:id/notifications/:notifId | `{ read: boolean }`                            | `{ message: string, unreadCount: number }`                                                                             | 200, 401, 403, 404      | Marquage d'une notification comme lue/non lue (ownership requis).                                       |
| DELETE | /users/:id/notifications/:notifId | -                                              | -                                                                                                                      | 204, 401, 403, 404      | Suppression d'une notification (ownership requis).                                                      |
| POST   | /users/:id/export                 | -                                              | `{ message: string }`                                                                                                  | 200, 401, 403           | Demande d'export des données personnelles (RGPD, envoi par email). Ownership requis.                    |

#### 4.2.2 Notes techniques

- Ownership requis: Tous les endpoints /users/:id nécessitent que l'utilisateur authentifié soit le propriétaire (userId du token = :id) sauf pour les administrateurs.
- Avatar: Taille max 2 Mo, formats JPG/PNG/WebP, upload en multipart/form-data.
- Anonymisation RGPD: La suppression de compte conserve les recettes et commentaires avec la mention "Utilisateur supprimé".

### 4.3 Recipes

| Verbe  | Point d'accès       | Request body                                                                                                   | Response type                                                                                                                                                                                                 | Code d'état             | Fonction                                                                                            |
| ------ | ------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------- |
| GET    | /recipes            | -                                                                                                              | `{ recipes: array, total: number }`                                                                                                                                                                           | 200                     | Liste de toutes les recettes publiées. Accessible à tous (visiteurs inclus).                        |
| GET    | /recipes/all        | -                                                                                                              | `{recipes: array, total: number}`                                                                                                                                                                             | 200, 401, 403           | Liste de toutes les recettes. Filtrable par statut. **Admin/modérateur**                            |
| GET    | /recipes/:id        | -                                                                                                              | `{ recipeId, title, description, image, preparationTime, cookingTime, servings, difficulty, difficultySource, rating, ratingsCount, tags, badges, ingredients, steps, author, status, createdAt, updatedAt }` | 200, 404                | Détail complet d'une recette. Accessible à tous si published, ownership ou admin si autres statuts. |
| POST   | /recipes            | `{ title, description, preparationTime, cookingTime, servings, declaredDifficulty, tags, ingredients, steps }` | `{ recipeId, title, status, message }`                                                                                                                                                                        | 201, 400, 401           | Création d'une nouvelle recette (statut "pending" par défaut). Auth requise.                        |
| PATCH  | /recipes/:id        | `{ title, description, preparationTime, cookingTime, servings, declaredDifficulty, tags, ingredients, steps}`  | `{ message, status }`                                                                                                                                                                                         | 200, 400, 401, 403, 404 | Modification d'une recette (repasse en "pending" si published). Ownership ou admin requis.          |
| DELETE | /recipes/:id        | -                                                                                                              | -                                                                                                                                                                                                             | 204, 401, 403, 404      | Archivage d'une recette (soft delete — `deleted_at` est défini, la ligne reste en base). Ownership ou admin requis.                            |
| PUT    | /recipes/:id/image  | `{ image: file }`                                                                                              | `{ imageUrl }`                                                                                                                                                                                                | 200, 400, 401, 403, 404 | Upload/remplacement de la photo principale (max 5 Mo, JPG/PNG/WebP). Ownership ou admin requis.     |
| POST   | /recipes/:id/report | `{ details: string, reason: string, authorId: number, userId: number }`                                        | `{ reportId: number, message: string }`                                                                                                                                                                       | 201, 400, 401, 409      | Signalement d'une recette problématique. Auth requise.                                              |
| POST   | /recipes/validate-refs | `[{ recipeId: number, snapshotUpdatedAt: string }]`                                                         | `{ valid: number[], deleted: number[], modified: number[] }`                                                                                                                                                  | 200, 400, 401           | Vérifie l'état actuel d'une liste de références de recettes. Utilisé par le frontend pour détecter les références périmées dans la liste de courses active. Auth requise. |

#### 4.3.1 Notes techniques

**Statuts de recettes :**

- `draft` : Brouillon (visible uniquement par l'auteur) - Should have pour MVP
- `pending` : En attente de validation (visible par auteur + admins)
- `published` : Publiée et visible par tous
- `hidden` : Masquée suite à modération (visible par auteur + admins)

**Archivage (soft delete) :**

La suppression d'une recette ne retire pas la ligne de la base de données. Le champ `deleted_at` (timestamp, nullable) est défini sur la date de suppression. `null` = recette non archivée. Les recettes supprimées n'apparaissent plus dans les listings publics. Cette approche préserve l'intégrité des listes de courses sauvegardées qui référencent des recettes par ID.

**Endpoint `POST /recipes/validate-refs` :**

Prend un tableau de `{ recipeId, snapshotUpdatedAt }` — `snapshotUpdatedAt` est la date à laquelle la liste de courses a été générée. Retourne trois catégories :
- `deleted` : recette supprimée (`deleted_at` défini) ou introuvable en base
- `modified` : recette modifiée après `snapshotUpdatedAt` (ingrédients potentiellement différents)
- `valid` : recette inchangée

**Tri :**

Les recettes sont triées côté bakend, /recipes ne renvoie que le recettes ``published`
Utiliser /recipes/all pour les actions admin et modérateur

Exemples :

```
GET /recipes/all?status=pending
GET /recipes/all?status=pending,hidden
GET /recipes/all?status=published,pending
```

**Difficulté :**

- `declaredDifficulty` : Déclarée par l'auteur (1-3)
- `difficulty` (response) : Affiche la difficulté déclarée, puis remplacée par la moyenne après 20-30 avis
- `difficultySource` : "author" ou "community (X avis)"

**Images :**
Placeholder intelligent basé sur le premier tag si pas d'image. Redimensionnement automatique (Should have).

**Modification :** Recette `published` → repasse en `pending` (re-validation requise).

**Délai de correction :** Recette masquée → 2 semaines pour corriger (rappel à J+7). Suppression auto si pas de correction.

**Signalement de recettes :**

Tout utilisateur authentifié peut signaler une recette via `POST /recipes/:id/report`. La gestion du champ `reason` dépend du rôle :

- **Utilisateur standard** : champ `reason` optionnel (signalement simple)
- **Modérateur/Admin** : champ `reason` obligatoire (motif de masquage)

Le signalement crée un report avec statut `pending`, visible dans la section modération du profil des modérateurs et admins.

### 4.4 Ingrédients

| Verbe | Point d'accès           | Request body | Response type                                                           | Code d'état | Fonction                                          |
| ----- | ----------------------- | ------------ | ----------------------------------------------------------------------- | ----------- | ------------------------------------------------- |
| GET   | /ingredients            | -            | `{ ingredients: array, total: number }`                                 | 200         | Liste complète des ingrédients. Accessible à tous |
| GET   | /ingredients/:id        | -            | `{ ingredientId, name: string, category: string, allowedUnits: array }` | 200, 404    | Détails d'un ingrédient. Accessible à tous        |
| GET   | /ingredients/categories | -            | `{ categories: array }`                                                 | 200         | Liste complète des catégories. Accessible à tous  |

#### 4.4.1 Notes techniques

**Catégories de courses (fixes) :**

- Fruits & légumes
- Viandes & poissons
- Produits laitiers & œufs
- Épicerie
- Surgelés
- Boissons
- Condiments & épices
- Divers

**Unités autorisées par type :**

- **Liquides** : ml, cl, L
- **Solides** : g, kg
- **Comptables** : pièce, tranche, gousse

**Normalisation :**
Les ingrédients sont stockés de manière normalisée (ex: "Farine", "Lait", "Poulet") pour permettre la consolidation dans les listes de courses.

**Suppression protégée :**
Un ingrédient ne peut être supprimé que s'il n'est utilisé dans aucune recette (contrainte d'intégrité référentielle). Code 409 si tentative de suppression d'un ingrédient utilisé.

**Approche pragmatique :**
Démarrage avec des ingrédients génériques, ajout de variantes selon les besoins (ex: "Farine" plutôt que "Farine T45", "Farine T55"...).

### 4.5 Reviews

| Verbe  | Point d'accès        | Request body                                                            | Response type                                                                                                                                                | Code d'état             | Fonction                                                                                                         |
| ------ | -------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| GET    | /recipes/:id/reviews | -                                                                       | `{ reviews: array, total: number, averageQuality: number, averageDifficulty: number }`                                                                       | 200, 404                | Liste des avis d'une recette avec moyennes. Accessible à tous.                                                   |
| POST   | /recipes/:id/reviews | `{ qualityRating: number, difficultyRating: number, comment: string }`  | `{ reviewId: number, message: string }`                                                                                                                      | 201, 400, 401, 409      | Création d'un avis (au moins un champ obligatoire parmi les 3). Un seul avis par user par recette. Auth requise. |
| GET    | /reviews/:id         | -                                                                       | `{ reviewId: number, qualityRating: number, difficultyRating: number, comment: string, author: object, recipeId: number, createdAt: date, updatedAt: date }` | 200, 404                | Détail d'un avis. Accessible à tous.                                                                             |
| PATCH  | /reviews/:id         | `{ qualityRating: number, difficultyRating: number, comment: string }`  | `{ message: string }`                                                                                                                                        | 200, 400, 401, 403, 404 | Modification partielle d'un avis. Ownership requis.                                                              |
| DELETE | /reviews/:id         | -                                                                       | -                                                                                                                                                            | 204, 401, 403, 404      | Suppression d'un avis. Ownership ou admin requis.                                                                |
| POST   | /reviews/:id/report  | `{ details: string, reason: string, authorId: number, userId: number }` | `{ message: string }`                                                                                                                                        | 201, 400, 401           | Signalement d'un avis problématique. Auth requise.                                                               |

#### 4.5.1 Notes techniques

**Validation de création :**
Au moins un des trois champs doit être fourni : `qualityRating`, `difficultyRating`, ou `comment`. Code 400 si les trois sont vides/null.

**Contrainte d'unicité :**
Un utilisateur ne peut poster qu'un seul avis par recette. Tentative de doublon → code 409 avec message.

**Notes (1-5) :**

- `qualityRating` : Note de qualité de la recette

**Difficulté (1-3) :**

- `difficultyRating` : Difficulté perçue par l'utilisateur

**Calcul de la difficulté affichée :**

- Moins de 30 avis → affiche `declaredDifficulty` (déclarée par l'auteur)
- Plus de 30 avis → affiche la moyenne des `difficultyRating` utilisateurs

**Modification avec mention :**
Si un avis est modifié, afficher "Modifié le [date]" dans l'UI frontend.

**Signalement :**
Les avis signalés sont visibles dans le tableau de bord modérateur pour traitement.

**Suppression par modérateur :**
Les admins peuvent supprimer des avis problématiques après signalement.

### 4.6 Listes de courses

| Verbe  | Point d'accès          | Request body                     | Response type                                                                   | Code d'état   | Fonction                                                  |
| ------ | ---------------------- | -------------------------------- | ------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------- |
| GET    | /shopping-lists        | -                                | `{ shoppingLists: array }`                                                      | 200, 401      | Liste des listes de courses de l'utilisateur authentifié. |
| POST   | /shopping-lists        | `{ name: string, items: array }` | `{ shoppingListId: number, name: string, createdAt: date, itemsCount: number }` | 201, 400, 401 | Sauvegarde d'une liste de courses générée côté client.    |
| GET    | /shopping-lists/:id    | -                                | `{ shoppingListId: number, name: string, createdAt: date, items: array }`       | 200, 401, 404 | Récupération d'une liste de courses spécifique.           |
| DELETE | /shopping-lists/:id    | -                                | -                                                                               | 204, 401, 404 | Suppression d'une liste de courses sauvegardée.           |
| GET    | /shopping-lists/active | -                                | `{ data: object, updatedAt: date }`                                             | 200, 401, 404 | Récupérer la liste active de l'utilisateur.               |
| PUT    | /shopping-lists/active | `{ data: object }`               | `{ updatedAt: date }`                                                           | 200, 401      | Sauvegarder/mettre à jour la liste active (upsert).       |
| DELETE | /shopping-lists/active | -                                | -                                                                               | 204, 401      | Supprimer la liste active.                                |

#### 4.6.1 Notes techniques

- **Authentification :** Tous les endpoints nécessitent un token JWT valide. L'identifiant utilisateur est extrait du token (pas de paramètre `:id` dans l'URL).
- **Ownership :** Un utilisateur ne peut accéder qu'à ses propres listes. La vérification se fait côté service en comparant le `user_id` de la liste avec celui du token.
- **Génération côté client :** La consolidation des ingrédients (regroupement, calcul des quantités par portions) se fait entièrement côté frontend. L'API ne fait que persister les références de recettes et le nombre de portions.
- **Format `items` :** `[{ recipeId: number, servings: number }]` — référence aux recettes avec le nombre de portions choisi. Le frontend re-dérive la liste d'ingrédients consolidée au chargement.
- **Liste active (`/active`)** : Snapshot JSON complet de l'état du store frontend (catégories, items, états cochés, résumé, références de recettes). Une seule liste active par utilisateur (upsert via PUT). Le frontend synchronise automatiquement (debounced) vers le serveur lorsque l'utilisateur est authentifié. Le serveur fait autorité — au chargement, le frontend remplace son état local par celui du serveur.

### 4.7 Modération

| Verbe | Point d'accès         | Request body                                   | Response type                                                                                                                                                  | Code d'état             | Fonction                                                                                                                                                                    |
| ----- | --------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET   | /reports              | -                                              | `{ reports: array, total: number }`                                                                                                                            | 200, 401, 403           | Liste des signalements. Moderator voit : reports `pending` + ses propres reports `hidden`. Admin voit tous les reports.                                                     |
| GET   | /reports/:id          | -                                              | `{ reportId: number, type: string, targetId: number, reason: string, status: string, reporter: object, moderator: object, createdAt: date, resolvedAt: date }` | 200, 401, 403, 404      | Détail d'un signalement. Moderator ou admin uniquement.                                                                                                                     |
| PATCH | /reports/:id/validate | `{ action: string, moderatorComment: string }` | `{ message: string }`                                                                                                                                          | 200, 400, 401, 403, 404 | Validation d'un signalement par moderator. Si action="hide" → masque la ressource + notifie l'auteur. Si action="dismiss" → rejette le signalement. **Moderator ou admin**. |
| PATCH | /reports/:id/resolve  | `{ action: string, adminComment: string }`     | `{ message: string }`                                                                                                                                          | 200, 400, 401, 403, 404 | Résolution finale par admin. Actions possibles : "restore" (rétablit si signalement abusif), "delete" (suppression définitive), "dismiss" (rejette). **Admin uniquement**.  |

#### 4.7.1 Notes techniques

**Statuts des signalements :**

- `pending` : En attente de traitement par moderator
- `hidden` : Validé par moderator, ressource masquée
- `dismissed` : Rejeté (signalement non fondé)
- `resolved` : Traité définitivement par admin (restore ou delete)

**Types de signalements :**

- `recipe` : Signalement d'une recette
- `review` : Signalement d'un commentaire/avis

**Permissions de lecture :**

- **Moderator** : `GET /reports` renvoie uniquement :
  - Les reports `pending` (pour traitement)
  - Ses propres reports `hidden` (suivi de ses validations)
- **Administrator** : `GET /reports` renvoie tous les reports (tous statuts confondus)

**Filtrage par query params :**

```
GET /reports?type=recipe          # Filtrer par type
GET /reports?status=pending       # Filtrer par statut
GET /reports?reporter=12          # Mes signalements (moderator)
```

**Workflow complet :**

1. User/Moderator crée un signalement → statut `pending`
2. Moderator valide (`action: "hide"`) → statut `hidden`, ressource masquée, auteur notifié
3. Moderator rejette (`action: "dismiss"`) → statut `dismissed`
4. Admin résout (`action: "restore"|"delete"`) → statut `resolved`

**Notifications :**

- Lors du masquage (`hidden`) : l'auteur de la ressource est notifié avec le motif
- Rappel après 1 semaine si pas de correction
- Suppression définitive après 2 semaines sans correction

**Actions possibles :**

- `hide` : Masque la ressource (moderator)
- `dismiss` : Rejette le signalement (moderator ou admin)
- `restore` : Rétablit une ressource masquée (admin uniquement)

### 4.8 Administration

#### 4.8.1 Gestion des utilisateurs

| Verbe | Point d'accès    | Request body                      | Response type                     | Code d'état             | Fonction                                                                                                     |
| ----- | ---------------- | --------------------------------- | --------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| GET   | /admin/users     | -                                 | `{ users: array, total: number }` | 200, 401, 403           | Liste de tous les utilisateurs. Filtrable par rôle via query params (?role=moderator). **Admin uniquement.** |
| PATCH | /users/:id/role  | `{ role: string }`                | `{ message: string }`             | 200, 400, 401, 403, 404 | Modification du rôle d'un utilisateur (promotion/rétrogradation moderator). **Admin uniquement.**            |
| PATCH | /users/:id/ban   | `{ reason: string, until: date }` | `{ message: string }`             | 200, 400, 401, 403, 404 | Bannissement temporaire d'un utilisateur avec motif et date de fin. **Admin uniquement.**                    |
| PATCH | /users/:id/unban | -                                 | `{ message: string }`             | 200, 401, 403, 404      | Rétablissement d'un utilisateur. **Admin uniquement.**                                                       |

#### 4.8.2 Gestion des recettes

| Verbe | Point d'accès         | Request body                            | Response type                       | Code d'état             | Fonction                                                                                                                                                 |
| ----- | --------------------- | --------------------------------------- | ----------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET   | /recipes/pending      | -                                       | `{ recipes: array, total: number }` | 200, 401, 403           | Liste des recettes en attente de validation. **Admin uniquement.**                                                                                       |
| PATCH | /recipes/:id/validate | `{ approved: boolean, reason: string }` | `{ message: string }`               | 200, 400, 401, 403, 404 | Validation ou refus d'une recette. Si approved=true → status "published", si false → status "hidden" avec notification à l'auteur. **Admin uniquement.** |
| PATCH | /recipes/:id/hide     | `{ reason: string }`                    | `{ message: string }`               | 200, 400, 401, 403, 404 | Masquage d'une recette publiée avec motif. Notifie l'auteur. **Moderator ou admin.**                                                                     |
| PATCH | /recipes/:id/restore  | -                                       | `{ message: string }`               | 200, 401, 403, 404      | Rétablissement d'une recette masquée (si signalement abusif). **Admin uniquement.**                                                                      |
| PATCH | /recipes/:id/badge    | `{ badge: string }`                     | `{ message: string }`               | 200, 400, 401, 403, 404 | Attribution d'un badge ("official" ou "sponsored"). **Admin uniquement.**                                                                                |

#### 4.8.3 Gestion des ingrédients

| Verbe  | Point d'accès    | Request body                                              | Response type                                             | Code d'état             | Fonction                                                                                         |
| ------ | ---------------- | --------------------------------------------------------- | --------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| POST   | /ingredients     | { name: string, category: string, allowedUnits: array }`` | `{ ingredientId: number, name: string, message: string }` | 201, 400, 401, 403, 409 | Création d'un nouvel ingrédient normalisé. **Admin uniquement.**                                 |
| PATCH  | /ingredients/:id | `{ name: string, category: string, allowedUnits: array }` | `{ message: string }`                                     | 200, 400, 401, 403, 404 | Modification d'un ingrédient. **Admin uniquement.**                                              |
| DELETE | /ingredients/:id | -                                                         | -                                                         | 204, 401, 403, 404, 409 | Suppression d'un ingrédient (uniquement si non utilisé dans des recettes). **Admin uniquement.** |

#### 4.8.4 Gestion des tags

| Verbe  | Point d'accès | Request body       | Response type                                      | Code d'état             | Fonction                                                                                  |
| ------ | ------------- | ------------------ | -------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| GET    | /tags         | -                  | `{ tags: array, total: number }`                   | 200                     | Liste de tous les tags disponibles. Accessible à tous.                                    |
| POST   | /tags         | `{ name: string }` | `{ tagId: number, name: string, message: string }` | 201, 400, 401, 403, 409 | Création d'un nouveau tag. **Admin uniquement.**                                          |
| PATCH  | /tags/:id     | `{ name: string }` | `{ message: string }`                              | 200, 400, 401, 403, 404 | Modification du nom d'un tag existant. **Admin uniquement.**                              |
| DELETE | /tags/:id     | -                  | -                                                  | 204, 401, 403, 404, 409 | Suppression d'un tag (uniquement si non utilisé dans des recettes). **Admin uniquement.** |

#### 4.8.5 Notes techniques

**Gestion des rôles :**

- Rôles disponibles : `user`, `moderator`, `administrator`
- La promotion/rétrogradation se fait uniquement entre `user` ↔ `moderator`
- Le rôle `administrator` ne peut pas être attribué via l'API (sécurité)

**Bannissement :**

- Le bannissement est toujours temporaire avec une date de fin obligatoire
- Un utilisateur banni ne peut plus se connecter jusqu'à la date de fin
- Ses contenus restent visibles avec mention "Utilisateur banni"
- Le rétablissement peut se faire avant la date de fin prévue

**Validation des recettes :**

- Seuls les admins peuvent valider/refuser les recettes en attente
- Les moderators peuvent masquer des recettes déjà publiées
- Le masquage déclenche un délai de 2 semaines pour correction

**Suppression protégée :**
Ingrédients et tags ne peuvent être supprimés que s'ils ne sont pas utilisés dans des recettes (code 409 sinon).

**Filtrage administrateur :**

```
GET /admin/users?role=moderator     # Tous les moderators
GET /admin/users?banned=true        # Utilisateurs bannis
GET /recipes/pending                 # Recettes en attente
```

---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
