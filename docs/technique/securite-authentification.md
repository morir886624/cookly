---
title: Sécurité & Authentification - Application Batch Cooking
author: T. KARCHER
creator: Typora inc.
subject: Documentation
header:
footer: Sécurité & Authentification - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Sécurité & Authentification

---

**Date de création :** 05/03/2026 - T. KARCHER
**Date de modification :** 05/03/2026 - T. KARCHER
**Matière :** Documentation

---

## Sommaire

> [TOC]

<div style="page-break-after:auto"></div>

## 1. Vue d'ensemble

Ce document décrit le système d'authentification complet de Cookly : comment les tokens sont générés, stockés, transmis et révoqués, ainsi que les mécanismes de protection associés (headers, rate limiting, validation des données).

Tout le flux d'authentification repose sur **deux tokens JWT** : un access token de courte durée et un refresh token de longue durée. Les deux transitent exclusivement via des **cookies httpOnly** — jamais dans le corps de la réponse ni dans le localStorage.

---

## 2. Les tokens JWT

### 2.1 Access token

Le token d'accès est un JWT signé avec `JWT_SECRET`. Il est inclus automatiquement dans chaque requête via le cookie `access_token`.

| Propriété    | Valeur                               |
|--------------|--------------------------------------|
| Durée de vie | 1 heure (configurable via `JWT_EXPIRE`) |
| Payload      | `{ userId }`                         |
| Cookie       | `access_token`, httpOnly, sameSite strict |
| Stockage     | Côté navigateur uniquement (cookie)  |

### 2.2 Refresh token

Le refresh token permet d'obtenir un nouvel access token sans redemander les identifiants.

| Propriété    | Valeur                                        |
|--------------|-----------------------------------------------|
| Durée de vie | 7 jours (configurable via `REFRESH_TOKEN_EXPIRE`) |
| Payload      | `{ userId }`                                  |
| Cookie       | `refresh_token`, httpOnly, sameSite strict    |
| Stockage     | Cookie navigateur + **hash SHA-256 en base de données** |

Le refresh token lui-même n'est jamais stocké en clair en base. On stocke uniquement son hash :

```javascript
// backend/src/services/auth.service.js
const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');
```

La table `refresh_tokens` contient :

```
id, user_id, token_hash (varchar 64), expires_at, revoked_at, created_at
```

### 2.3 Token de vérification email

Un troisième type de token JWT est utilisé pour la vérification d'adresse email (création de compte ou changement d'email).

| Propriété    | Valeur                           |
|--------------|----------------------------------|
| Durée de vie | 15 minutes                       |
| Payload      | `{ userId, email }`              |
| Transmission | Lien dans un email               |
| Stockage     | Valeur brute en base (`email_verify_token`) + date d'expiration |

---

## 3. Flux complets

### 3.1 Inscription

```
[Client]  POST /api/auth/register  { email, password }
    ↓
[Zod]     Validation : email valide, mot de passe ≥ 12 car., 1 maj., 1 chiffre
    ↓
[Service] Normalisation email (trim + lowercase)
          Vérification doublon en base
          Hash du mot de passe (bcrypt, 10 rounds)
          Génération d'un pseudonyme provisoire (prefix_email + 4 chiffres)
          Création de l'utilisateur (email_verified: false)
    ↓
[Service] Génération du token de vérification (JWT 15 min, payload: userId + email)
          Sauvegarde du token en base (email_verify_token + email_verify_expires)
          Envoi de l'email de vérification (via Nodemailer / Mailpit en dev)
    ↓
[Client]  { success: true }   ← pas de connexion automatique
```

L'utilisateur ne peut pas se connecter tant que `email_verified` est `false`.

### 3.2 Vérification de l'email (nouveau compte)

```
[Client]  Clique sur le lien dans l'email
          GET /api/auth/verify-email?token=<jwt>
    ↓
[Service] Décodage du JWT (userId + email)
          Récupération de l'utilisateur
          Vérification : token en base identique + non expiré
          Vérification : pending_email est null (→ nouveau compte)
          Mise à jour : email_verified = true, token effacé
    ↓
[Service] Génération de l'access token + refresh token
          Stockage du hash refresh en base
    ↓
[Controller] setAuthCookies(res, accessToken, refreshToken)
[Client]  { success: true }   ← session ouverte automatiquement
```

### 3.3 Connexion

```
[Client]  POST /api/auth/login  { email, password }
    ↓
[Rate limiter] 20 requêtes / 15 min par IP sur /api/auth
[Zod]          Validation : email valide, password non vide
    ↓
[Service] Recherche de l'utilisateur par email
          Vérification du mot de passe (bcrypt.compare)
          Vérification : compte non anonymisé, non supprimé
          Vérification : email_verified = true
          Vérification : ban_until < now (sinon ForbiddenError)
    ↓
[Service] Génération access token + refresh token
          Hash du refresh token → stockage en base (expires_at +7j)
    ↓
[Controller] setAuthCookies(res, accessToken, refreshToken)
[Client]  { success: true }
```

Après le login, le frontend appelle immédiatement `GET /api/auth/me` pour charger les données utilisateur dans le store Zustand.

### 3.4 Renouvellement de session (refresh)

```
[Client]  fetchWithAuth reçoit une 401
          POST /api/auth/refresh  (cookie refresh_token envoyé automatiquement)
    ↓
[Service] Lecture du cookie refresh_token
          Hash SHA-256 du token
          Recherche du hash en base
          Si token révoqué → revokeAllUserTokens(userId) + erreur
              (détection de réutilisation — token theft detection)
          Si token expiré → révocation + erreur
          Si token valide → révocation de l'ancien token (rotation)
    ↓
[Service] Génération de nouveaux access + refresh tokens
          Stockage du nouveau hash en base
    ↓
[Controller] setAuthCookies(res, nouveauAccessToken, nouveauRefreshToken)
[Client]  Relance la requête originale qui avait échoué
```

La **rotation systématique** garantit qu'un refresh token ne peut être utilisé qu'une seule fois. Si un token révoqué est présenté, tous les tokens de l'utilisateur sont invalidés (protection contre le vol de token).

### 3.5 Déconnexion

```
[Client]  POST /api/auth/logout  (avec authenticate middleware)
    ↓
[Repository] revokeAllUserTokens(userId)  → tous les refresh tokens en base révoqués
[Controller] res.clearCookie('access_token').clearCookie('refresh_token')
[Client]  { success: true }   ← cookies supprimés côté navigateur
```

### 3.6 Changement d'email (vérification différée)

```
[Client]  PATCH /api/users/:id  { email: nouvelEmail }
    ↓
[Service] Si email différent de l'actuel :
          Stockage du nouvel email dans pending_email (email actuel inchangé)
          Génération token vérification (JWT 15 min, payload: userId + nouvelEmail)
          Sauvegarde token en base
          Envoi email de vérification à la nouvelle adresse
[Client]  Toast info "Un email de vérification a été envoyé"
    ↓
[Client]  Clique sur le lien → GET /api/auth/verify-email?token=<jwt>
    ↓
[Service] Décodage du JWT
          Vérification token en base + non expiré
          Vérification : pending_email non null (→ cas changement d'email)
          Vérification : pending_email === decoded.email
          Mise à jour : email ← pending_email, pending_email ← null, token effacé
    ↓
[Controller] setAuthCookies(res, accessToken, refreshToken)  ← session renouvelée
[Client]  { success: true }
```

L'ancienne adresse reste active jusqu'à confirmation. La même route `/verify-email` gère les deux cas (nouveau compte et changement) grâce à la présence ou non de `pending_email`.

---

## 4. Transmission des tokens (cookies)

Les deux tokens sont transmis via des cookies configurés dans `backend/src/utils/setAuhCookies.js` :

```javascript
res.cookie('access_token', accessToken, {
  httpOnly: true,      // Inaccessible au JavaScript du navigateur (protection XSS)
  secure: isProd,      // HTTPS uniquement en production
  sameSite: 'strict',  // Pas envoyé sur les requêtes cross-site (protection CSRF)
  maxAge: 10 * 60 * 1000,  // 10 minutes
});

res.cookie('refresh_token', refreshToken, {
  httpOnly: true,
  secure: isProd,
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 jours
});
```

**Pourquoi httpOnly ?** Un cookie httpOnly n'est pas accessible via `document.cookie` en JavaScript. Même en cas de faille XSS, le script malveillant ne peut pas lire le token.

**Pourquoi sameSite strict ?** Le navigateur n'envoie pas le cookie sur les requêtes initiées depuis un autre site (protection CSRF sans token supplémentaire).

**Côté frontend**, chaque appel `fetchWithAuth` inclut `credentials: 'include'` pour que le navigateur envoie les cookies automatiquement.

---

## 5. Middleware d'authentification

`backend/src/middleware/authenticate.js` protège les routes qui l'utilisent :

```
1. Lecture du cookie access_token
2. Vérification JWT (signature + expiration)
3. Récupération de l'utilisateur en base (avec son rôle)
4. Vérification du ban (ban_until > now → ForbiddenError)
5. Injection dans req.user : { user_id, role }
```

En cas de token expiré, la réponse est `401`. Le frontend intercepte ce 401 dans `fetchWithAuth`, tente un refresh, et relance la requête originale si le refresh réussit. Si le refresh échoue, l'utilisateur est déconnecté et redirigé vers `/login?sessionExpired=true`.

Deux middlewares de rôle s'appuient sur `authenticate` :

- `requireAdmin` — refuse si `req.user.role !== 'admin'`
- `requireModerator` — accepte `moderator` ou `admin`

---

## 6. Validation des données (Zod)

Chaque route sensible est précédée d'un middleware `validate(schema)` défini dans `backend/src/middleware/validate.js`. Le schema Zod parse et nettoie `req.body` avant que le contrôleur ne le touche.

Schemas en place :

| Fichier                       | Schemas                              |
|-------------------------------|--------------------------------------|
| `src/schemas/auth.schema.js`  | `loginSchema`, `registerSchema`      |
| `src/schemas/recipes.schema.js` | Création et mise à jour de recette |
| `src/schemas/users.schema.js` | Mise à jour de profil                |

Exemple pour l'inscription :

```javascript
export const registerSchema = z.object({
  email: z.email('Email invalide'),
  password: z
    .string()
    .min(12, 'Minimum 12 caractères')
    .refine((v) => /[A-Z]/.test(v), 'doit contenir une majuscule')
    .refine((v) => /\d/.test(v), 'doit contenir un chiffre'),
});
```

---

## 7. Protection du serveur

### 7.1 Rate limiting

Un limiteur est monté **avant** les routes `/api/auth` dans `app.js` :

```javascript
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // Fenêtre de 15 minutes
  max: 20,                    // 20 requêtes maximum par IP
  message: { error: { message: 'Trop de tentatives, réessayez dans 15 minutes' } },
});
app.use('/api/auth', authLimiter);
```

Cela protège contre les attaques par force brute sur les endpoints de connexion et d'inscription.

### 7.2 En-têtes de sécurité (Helmet)

`helmet` est monté sur l'application et configure automatiquement plusieurs en-têtes HTTP :

| En-tête                     | Effet                                                  |
|-----------------------------|--------------------------------------------------------|
| `X-Content-Type-Options`    | Empêche le navigateur de deviner le type MIME          |
| `X-Frame-Options`           | Bloque l'affichage dans une iframe (protection clickjacking) |
| `Strict-Transport-Security` | Force HTTPS en production                             |
| `Referrer-Policy`           | Limite les informations envoyées dans le header Referer |

Les directives `crossOriginResourcePolicy`, `crossOriginOpenerPolicy` et `crossOriginEmbedderPolicy` sont désactivées car elles bloquent les requêtes CORS avec credentials pour les backends API purs.

### 7.3 CORS

Seules les origines listées dans `ALLOWED_ORIGINS` (variable d'environnement) peuvent effectuer des requêtes. `credentials: true` est nécessaire pour que le navigateur accepte d'envoyer les cookies cross-origin (frontend `localhost:5173` → backend `localhost:5000`).

---

## 8. Variables d'environnement liées à l'auth

| Variable               | Description                         | Valeur par défaut |
|------------------------|-------------------------------------|-------------------|
| `JWT_SECRET`           | Clé de signature des JWT            | **obligatoire**   |
| `JWT_EXPIRE`           | Durée de vie de l'access token      | `1h`              |
| `REFRESH_TOKEN_EXPIRE` | Durée de vie du refresh token       | `7d`              |
| `ALLOWED_ORIGINS`      | Origines CORS autorisées (CSV)      | `http://localhost:5173` |
| `FRONTEND_URL`         | URL de base pour les liens email    | `http://localhost:5173` |
| `NODE_ENV`             | `production` active `secure` sur les cookies | `development` |

---

## 9. Récapitulatif des routes

| Méthode | Route                    | Auth requise | Description                        |
|---------|--------------------------|--------------|------------------------------------|
| POST    | `/api/auth/register`     | Non          | Inscription + envoi email          |
| POST    | `/api/auth/login`        | Non          | Connexion + set cookies            |
| GET     | `/api/auth/me`           | Oui          | Données de l'utilisateur connecté  |
| POST    | `/api/auth/refresh`      | Non          | Renouvellement de session          |
| GET     | `/api/auth/verify-email` | Non          | Vérification email (compte ou changement) |
| POST    | `/api/auth/logout`       | Oui          | Déconnexion + révocation tokens    |
