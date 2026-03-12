---
title: Modélisation statique - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Modélisation statique - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Modélisation statique

---

**Date de création :** 11/01/2026 - V. KOCHER
**Date de modification :** 12/03/2026 - T. KARCHER
**Matière :** Documentation
**Source de vérité :** `backend/prisma/schema.prisma`

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document regroupe les documents concernant la modélisation statique. C'est à dire le dictionnaire de données, les modèles entités-associations et logiques, le diagramme de classes. Les sépcifications de l'API REST sont dans un autre fichier.

## 2. Dictionnaire des données

### 2.1 Tables de référence

#### 2.1.1 Tags

| Attribut | Type        | Contraintes     | Description        |
| -------- | ----------- | --------------- | ------------------ |
| tag_id   | SERIAL      | PRIMARY KEY     | Identifiant unique |
| label    | VARCHAR(50) | NOT NULL, UNIQUE | Libellé du tag     |

#### 2.1.2 Status

| Attribut  | Type        | Contraintes | Description        |
| --------- | ----------- | ----------- | ------------------ |
| status_id | SERIAL      | PRIMARY KEY | Identifiant unique |
| label     | VARCHAR(50) | NOT NULL    | Libellé du statut  |

**Valeurs :** draft, pending, published, hidden

#### 2.1.3 Categories

| Attribut    | Type        | Contraintes     | Description             |
| ----------- | ----------- | --------------- | ----------------------- |
| category_id | SERIAL      | PRIMARY KEY     | Identifiant unique      |
| label       | VARCHAR(50) | NOT NULL, UNIQUE | Libellé de la catégorie |

**Usage :** Catégories d'ingrédients pour le tri de la liste de courses.

#### 2.1.4 Units

| Attribut | Type        | Contraintes | Description        |
| -------- | ----------- | ----------- | ------------------ |
| unit_id  | SERIAL      | PRIMARY KEY | Identifiant unique |
| label    | VARCHAR(50) | NOT NULL    | Libellé de l'unité |

**Valeurs :** ml, cl, L, g, kg, pièce, tranche, gousse, cuillère à soupe, cuillère à café

#### 2.1.5 Roles

| Attribut | Type        | Contraintes | Description        |
| -------- | ----------- | ----------- | ------------------ |
| role_id  | SERIAL      | PRIMARY KEY | Identifiant unique |
| label    | VARCHAR(50) | NOT NULL    | Libellé du rôle    |

**Valeurs en BDD :** user, moderator, admin

**Note :** Le rôle "visitor" n'est pas stocké en base (utilisateur non authentifié). C'est un niveau de permission appliqué côté application pour les utilisateurs non connectés.

<div style="page-break-after:always"></div>

### 2.2 Utilisateurs et préférences

#### 2.2.1 Users

| Attribut               | Type         | Contraintes               | Description                                               |
| ---------------------- | ------------ | ------------------------- | --------------------------------------------------------- |
| user_id                | SERIAL       | PRIMARY KEY               | Identifiant unique                                        |
| name                   | VARCHAR(50)  | NOT NULL                  | Nom                                                       |
| surname                | VARCHAR(50)  | NOT NULL                  | Prénom                                                    |
| pseudonyme             | VARCHAR(50)  | NOT NULL, UNIQUE          | Pseudonyme                                                |
| email                  | VARCHAR(50)  | NOT NULL, UNIQUE          | Email                                                     |
| avatar_url             | TEXT         | NULL                      | URL de l'avatar (Cloudinary)                              |
| password_hash          | VARCHAR(255) | NOT NULL                  | Hash du mot de passe                                      |
| is_active              | BOOLEAN      | DEFAULT TRUE              | Compte actif (suspension/déactivation utilisateur)        |
| created_at             | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de création                                          |
| updated_at             | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de modification                                      |
| banned_at              | TIMESTAMP    | NULL                      | Date du bannissement (admin uniquement)                   |
| ban_until              | TIMESTAMP    | NULL                      | Date d'expiration du ban (NULL = permanent)               |
| ban_reason             | TEXT         | NULL                      | Motif du bannissement                                     |
| marked_for_deletion_at | TIMESTAMP    | NULL                      | Date de marque pour suppression (RGPD, 30 jours)          |
| anonymized             | BOOLEAN      | DEFAULT FALSE             | Données anonymisées (pseudonyme → "Utilisateur supprimé") |
| email_verified         | BOOLEAN      | DEFAULT FALSE             | Email vérifié via lien de confirmation                    |
| email_verify_token     | VARCHAR(255) | NULL                      | Token temporaire pour vérification d'email                |
| email_verify_expires   | TIMESTAMP    | NULL                      | Expiration du token de vérification                       |
| password_reset_token   | VARCHAR(255) | NULL                      | Token pour réinitialisation du mot de passe               |
| password_reset_expires | TIMESTAMP    | NULL                      | Expiration du token de réinitialisation                   |
| pending_email          | VARCHAR(50)  | NULL                      | Email en attente de vérification (changement d'email)     |
| role_id                | INTEGER      | NOT NULL, FK → Roles      | Rôle de l'utilisateur                                     |

**Notes :**

- `is_active` : Utilisé pour la déactivation volontaire par l'utilisateur (pause de compte). Les admins n'utilisent pas ce champ, ils utilisent les champs de ban.
- `banned_at` : Date du bannissement par un admin. Combinée avec `ban_until` pour déterminer si l'utilisateur est actuellement banni.
- `ban_until` : NULL = bannissement permanent, une date = bannissement temporaire (rétablissement automatique possible après expiration).
- `ban_reason` : Stocké pour audit et notification à l'utilisateur.
- `marked_for_deletion_at` : Initialisée lors d'une demande de suppression de compte (RGPD). La suppression définitive intervient 30 jours après cette date.
- `anonymized` : Flag indiquant que les données personnelles ont été anonymisées. Les recettes et avis restent visibles avec la mention "Utilisateur supprimé".

#### 2.2.2 User_preferences

| Attribut            | Type      | Contraintes                  | Description                   |
| ------------------- | --------- | ---------------------------- | ----------------------------- |
| user_preferences_id | SERIAL    | PRIMARY KEY                  | Identifiant unique            |
| default_servings    | INTEGER   | NOT NULL, DEFAULT 4          | Nombre de portions par défaut |
| created_at          | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP    | Date de création              |
| updated_at          | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP    | Date de modification          |
| user_id             | INTEGER   | NOT NULL, UNIQUE, FK → Users | Utilisateur concerné          |

<div style="page-break-after:always"></div>

### 2.3. Recettes

#### 2.3.1 Recipes

| Attribut            | Type         | Contraintes               | Description                    |
| ------------------- | ------------ | ------------------------- | ------------------------------ |
| recipe_id           | SERIAL       | PRIMARY KEY               | Identifiant unique             |
| title               | VARCHAR(50)  | NOT NULL                  | Titre de la recette            |
| preparation_time    | INTEGER      | NOT NULL                  | Temps de préparation (min)     |
| cooking_time        | INTEGER      | NOT NULL                  | Temps de cuisson (min)         |
| default_servings    | INTEGER      | NOT NULL, DEFAULT 4       | Nombre de portions             |
| declared_difficulty | SMALLINT     | NOT NULL                  | Difficulté déclarée (1-5)      |
| description         | TEXT         |                           | Description                    |
| created_at          | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de création               |
| updated_at          | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de modification           |
| deleted_at          | TIMESTAMP    | NULL                      | Date de suppression (soft delete) |
| marked_for_deletion_at | TIMESTAMP | NULL                      | Date de marquage pour suppression (30j RGPD) |
| photo_url           | TEXT         |                           | URL de la photo                |
| is_official         | BOOLEAN      | DEFAULT FALSE             | Badge officiel                 |
| is_sponsored        | BOOLEAN      | DEFAULT FALSE             | Badge sponsored                |
| average_quality     | NUMERIC(3,2) |                           | Note moyenne qualité           |
| average_difficulty  | NUMERIC(3,2) |                           | Difficulté moyenne perçue      |
| review_count        | INTEGER      | DEFAULT 0                 | Nombre d'avis                  |
| parent_recipe_id    | INTEGER      | FK → Recipes              | Recette parente (modification) |
| user_id             | INTEGER      | NOT NULL, FK → Users      | Auteur de la recette           |
| status_id           | INTEGER      | NOT NULL, FK → Status     | Statut de la recette           |

**Note :** Les colonnes average_quality, average_difficulty et review_count sont calculées automatiquement par des triggers.

#### 2.3.2 Steps

| Attribut    | Type         | Contraintes            | Description            |
| ----------- | ------------ | ---------------------- | ---------------------- |
| step_id     | SERIAL       | PRIMARY KEY            | Identifiant unique     |
| step_order  | INTEGER      | NOT NULL               | Ordre de l'étape       |
| description | TEXT         | NOT NULL               | Description de l'étape |
| photo_url   | VARCHAR(255) |                        | URL de la photo        |
| recipe_id   | INTEGER      | NOT NULL, FK → Recipes | Recette concernée      |

**Contrainte :** UNIQUE(recipe_id, step_order)

<div style="page-break-after:always"></div>

### 2.4. Ingrédients

#### 2.4.1 Ingredients

| Attribut      | Type        | Contraintes                   | Description                     |
| ------------- | ----------- | ----------------------------- | ------------------------------- |
| ingredient_id | SERIAL      | PRIMARY KEY                   | Identifiant unique              |
| name          | VARCHAR(50) | NOT NULL, UNIQUE              | Nom de l'ingrédient             |
| category_id   | INTEGER     | NOT NULL, FK → Categories     | Catégorie pour liste de courses |

#### 2.4.2 Ingredient_units

| Attribut      | Type    | Contraintes                   | Description     |
| ------------- | ------- | ----------------------------- | --------------- |
| ingredient_id | INTEGER | PRIMARY KEY, FK → Ingredients | Ingrédient      |
| unit_id       | INTEGER | PRIMARY KEY, FK → Units       | Unité autorisée |

**Usage :** Définit les unités autorisées pour chaque ingrédient.

#### 2.4.3 Recipe_ingredients

| Attribut      | Type          | Contraintes                   | Description     |
| ------------- | ------------- | ----------------------------- | --------------- |
| recipe_id     | INTEGER       | PRIMARY KEY, FK → Recipes     | Recette         |
| ingredient_id | INTEGER       | PRIMARY KEY, FK → Ingredients | Ingrédient      |
| quantity      | NUMERIC(10,2) | NOT NULL                      | Quantité        |
| unit_id       | INTEGER       | NOT NULL, FK → Units          | Unité de mesure |

**Contrainte :** FK(ingredient_id, unit_id) → Ingredient_units

<div style="page-break-after:always"></div>

### 2.5 Avis et signalements

#### 2.5.1 Reviews

| Attribut             | Type      | Contraintes               | Description          |
| -------------------- | --------- | ------------------------- | -------------------- |
| reviews_id           | SERIAL    | PRIMARY KEY               | Identifiant unique   |
| quality_rating       | INTEGER   | CHECK (1-5 ou NULL)       | Note qualité         |
| perceived_difficulty | INTEGER   | CHECK (1-5 ou NULL)       | Difficulté perçue    |
| comment_text         | TEXT      |                           | Commentaire          |
| created_at           | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création     |
| updated_at           | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| is_edited            | BOOLEAN   | DEFAULT FALSE             | Avis modifié         |
| is_hidden            | BOOLEAN   | DEFAULT FALSE             | Avis masqué (modérateur) |
| is_deleted           | BOOLEAN   | DEFAULT FALSE             | Avis supprimé (soft delete) |
| recipe_id            | INTEGER   | NOT NULL, FK → Recipes    | Recette concernée    |
| user_id              | INTEGER   | NOT NULL, FK → Users      | Auteur de l'avis     |

**Contraintes :**

- UNIQUE(recipe_id, user_id) : un seul avis par utilisateur par recette
- CHECK : au moins un champ rempli (quality_rating, perceived_difficulty ou comment_text)

#### 2.5.2 Recipe_reports

| Attribut   | Type        | Contraintes               | Description                                             |
| ---------- | ----------- | ------------------------- | ------------------------------------------------------- |
| report_id  | SERIAL      | PRIMARY KEY               | Identifiant unique du signalement                       |
| recipe_id  | INTEGER     | NOT NULL, FK → Recipes    | Recette signalée                                        |
| user_id    | INTEGER     | NOT NULL, FK → Users      | Auteur du signalement                                   |
| reason     | TEXT        | NOT NULL                  | Motif du signalement                                    |
| details    | TEXT        |                           | Détails supplémentaires (optionnel)                     |
| status     | VARCHAR(20) | DEFAULT 'pending'         | Statut (pending, hidden, dismissed, resolved)           |
| treated_by | INTEGER     | FK → Users, NULL          | Modérateur/admin ayant traité                           |
| treated_at | TIMESTAMP   | NULL                      | Date de traitement                                      |
| resolution | VARCHAR(20) | NULL                      | Action effectuée (hidden, restored, deleted, dismissed) |
| created_at | TIMESTAMP   | DEFAULT CURRENT_TIMESTAMP | Date du signalement                                     |

**Contrainte :** UNIQUE(recipe_id, user_id)

#### 2.5.3 Comment_reports

| Attribut   | Type        | Contraintes               | Description                                             |
| ---------- | ----------- | ------------------------- | ------------------------------------------------------- |
| report_id  | SERIAL      | PRIMARY KEY               | Identifiant unique du signalement                       |
| reviews_id | INTEGER     | NOT NULL, FK → Reviews    | Commentaire signalé                                     |
| user_id    | INTEGER     | NOT NULL, FK → Users      | Auteur du signalement                                   |
| reason     | TEXT        | NOT NULL                  | Motif du signalement                                    |
| details    | TEXT        |                           | Détails supplémentaires (optionnel)                     |
| status     | VARCHAR(20) | DEFAULT 'pending'         | Statut (pending, hidden, dismissed, resolved)           |
| treated_by | INTEGER     | FK → Users, NULL          | Modérateur/admin ayant traité                           |
| treated_at | TIMESTAMP   | NULL                      | Date de traitement                                      |
| resolution | VARCHAR(20) | NULL                      | Action effectuée (hidden, restored, deleted, dismissed) |
| created_at | TIMESTAMP   | DEFAULT CURRENT_TIMESTAMP | Date du signalement                                     |

**Contrainte :** UNIQUE(reviews_id, user_id)

<div style="page-break-after:always"></div>

### 2.6 Relations utilisateur-recette

#### 2.6.1 Recipe_tags

| Attribut  | Type    | Contraintes               | Description |
| --------- | ------- | ------------------------- | ----------- |
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette     |
| tag_id    | INTEGER | PRIMARY KEY, FK → Tags    | Tag         |

#### 2.6.2 User_favorites

| Attribut   | Type      | Contraintes               | Description      |
| ---------- | --------- | ------------------------- | ---------------- |
| recipe_id  | INTEGER   | PRIMARY KEY, FK → Recipes | Recette favorite |
| user_id    | INTEGER   | PRIMARY KEY, FK → Users   | Utilisateur      |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date d'ajout     |

<div style="page-break-after:always"></div>

### 2.7 Listes de courses

#### 2.7.1 Shopping_lists

| Attribut   | Type         | Contraintes               | Description              |
| ---------- | ------------ | ------------------------- | ------------------------ |
| list_id    | SERIAL       | PRIMARY KEY               | Identifiant unique       |
| name       | VARCHAR(100) | NOT NULL                  | Nom de la liste          |
| created_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de création         |
| updated_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de modification     |
| user_id    | INTEGER      | NOT NULL, FK → Users      | Propriétaire de la liste |

**Contrainte :** UNIQUE(user_id, name)

#### 2.7.2 Shopping_lists_recipes

| Attribut  | Type    | Contraintes                      | Description        |
| --------- | ------- | -------------------------------- | ------------------ |
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes        | Recette            |
| list_id   | INTEGER | PRIMARY KEY, FK → Shopping_lists | Liste de courses   |
| servings  | INTEGER | NOT NULL, DEFAULT 4              | Nombre de portions |

#### 2.7.3 Active_shopping_lists

| Attribut   | Type      | Contraintes               | Description             |
| ---------- | --------- | ------------------------- | ----------------------- |
| user_id    | INTEGER   | PRIMARY KEY, FK → Users   | Identifiant utilisateur |
| data       | JSONB     | NOT NULL                  | Liste de courses        |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification    |

### 2.8 Authentification et sécurité

#### 2.8.1 Refresh_tokens

| Attribut   | Type         | Contraintes               | Description                       |
| ---------- | ------------ | ------------------------- | --------------------------------- |
| id         | SERIAL       | PRIMARY KEY               | Identifiant unique                |
| user_id    | INTEGER      | NOT NULL, FK → Users      | Propriétaire du token             |
| token_hash | VARCHAR(64)  | NOT NULL                  | Hash du token (stocké en BDD)      |
| expires_at | TIMESTAMP    | NOT NULL                  | Date d'expiration du token        |
| revoked_at | TIMESTAMP    | NULL                      | Date de révocation (NULL = actif) |
| created_at | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Date de création                  |

**Indexes :** token_hash, user_id

### 2.9 Notifications

#### 2.9.1 Notifications

| Attribut        | Type        | Contraintes               | Description                               |
| --------------- | ----------- | ------------------------- | ----------------------------------------- |
| notification_id | SERIAL      | PRIMARY KEY               | Identifiant unique                        |
| user_id         | INTEGER     | NOT NULL, FK → Users      | Destinataire de la notification           |
| type            | VARCHAR(50) | NOT NULL                  | Type (recipe_hidden, review_hidden, etc.) |
| message         | TEXT        | NOT NULL                  | Message affiché à l'utilisateur           |
| target_type     | VARCHAR(20) | NOT NULL                  | Type de ressource (recipe, review)        |
| target_id       | INTEGER     | NOT NULL                  | ID de la ressource concernée              |
| read_at         | TIMESTAMP   | NULL                      | Date de lecture (NULL = non lu)           |
| created_at      | TIMESTAMP   | DEFAULT CURRENT_TIMESTAMP | Date de création                          |

## 3. Modèle entité-associations

![](./assets/modele-entitees-associations.jpg)

## 4. Modèle logique des données

![](./assets/modele-logique-donnees.jpg)

## 5. Diagramme de classes

![](./assets/diagramme-de-classes.jpg)

---

_Document réalisé dans le cadre de la formation CDA - CCI Campus 2025_
