---
title: Dictionnaire de données - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Dictionnaire de données - Projet CDA - Page ${pageNo} / ${totalPages}
---


# Dictionnaire de données

---

**Date de création :** 10/01/2026 - T. KARCHER  
**Date de modification :** 10/01/2026 - T. KARCHER  
**Matière :** Documentation  

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document recense l'ensemble des données manipulées par l'application Cookly. Il décrit les attributs, leurs types, leurs contraintes et leurs relations.

<div style="page-break-after:always"></div>

## 2. Tables de référence

### 2.1 Tags

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| tag_id | SERIAL | PRIMARY KEY | Identifiant unique |
| label | VARCHAR(50) | NOT NULL | Libellé du tag |

### 2.2 Status

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| status_id | SERIAL | PRIMARY KEY | Identifiant unique |
| label | VARCHAR(50) | NOT NULL | Libellé du statut |

**Valeurs :** draft, pending_validation, validated, masked

### 2.3 Categories

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| category_id | SERIAL | PRIMARY KEY | Identifiant unique |
| label | VARCHAR(50) | NOT NULL | Libellé de la catégorie |

**Usage :** Catégories d'ingrédients pour le tri de la liste de courses.

### 2.4 Units

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| unit_id | SERIAL | PRIMARY KEY | Identifiant unique |
| label | VARCHAR(50) | NOT NULL | Libellé de l'unité |

**Valeurs :** ml, cl, L, g, kg, pièce, tranche, gousse, cuillère à soupe, cuillère à café

### 2.5 Roles

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| role_id | SERIAL | PRIMARY KEY | Identifiant unique |
| label | VARCHAR(50) | NOT NULL | Libellé du rôle |

**Valeurs :** visitor, user, moderator, admin

<div style="page-break-after:always"></div>

## 3. Utilisateurs et préférences

### 3.1 Users

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| user_id | SERIAL | PRIMARY KEY | Identifiant unique |
| name | VARCHAR(50) | NOT NULL | Nom |
| surname | VARCHAR(50) | NOT NULL | Prénom |
| pseudonyme | VARCHAR(50) | NOT NULL, UNIQUE | Pseudonyme |
| email | VARCHAR(50) | NOT NULL, UNIQUE | Email |
| password_hash | VARCHAR(255) | NOT NULL | Hash du mot de passe |
| is_active | BOOLEAN | DEFAULT TRUE | Compte actif |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| role_id | INTEGER | NOT NULL, FK → Roles | Rôle de l'utilisateur |

### 3.2 User_preferences

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| user_preferences_id | SERIAL | PRIMARY KEY | Identifiant unique |
| default_servings | INTEGER | NOT NULL, DEFAULT 4 | Nombre de portions par défaut |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| user_id | INTEGER | NOT NULL, UNIQUE, FK → Users | Utilisateur concerné |

<div style="page-break-after:always"></div>

## 4. Recettes

### 4.1 Recipes

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | SERIAL | PRIMARY KEY | Identifiant unique |
| title | VARCHAR(50) | NOT NULL | Titre de la recette |
| preparation_time | INTEGER | NOT NULL | Temps de préparation (min) |
| cooking_time | INTEGER | NOT NULL | Temps de cuisson (min) |
| default_servings | INTEGER | NOT NULL, DEFAULT 4 | Nombre de portions |
| declared_difficulty | SMALLINT | NOT NULL | Difficulté déclarée (1-5) |
| description | TEXT |  | Description |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| photo_url | TEXT |  | URL de la photo |
| is_official | BOOLEAN | DEFAULT FALSE | Badge officiel |
| is_sponsored | BOOLEAN | DEFAULT FALSE | Badge sponsored |
| average_quality | NUMERIC(3,2) |  | Note moyenne qualité |
| average_difficulty | NUMERIC(3,2) |  | Difficulté moyenne perçue |
| review_count | INTEGER | DEFAULT 0 | Nombre d'avis |
| parent_recipe_id | INTEGER | FK → Recipes | Recette parente (modification) |
| user_id | INTEGER | NOT NULL, FK → Users | Auteur de la recette |
| status_id | INTEGER | NOT NULL, FK → Status | Statut de la recette |

**Note :** Les colonnes average_quality, average_difficulty et review_count sont calculées automatiquement par des triggers.

### 4.2 Steps

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| step_id | SERIAL | PRIMARY KEY | Identifiant unique |
| step_order | INTEGER | NOT NULL | Ordre de l'étape |
| description | TEXT | NOT NULL | Description de l'étape |
| photo_url | VARCHAR(255) |  | URL de la photo |
| recipe_id | INTEGER | NOT NULL, FK → Recipes | Recette concernée |

**Contrainte :** UNIQUE(recipe_id, step_order)

<div style="page-break-after:always"></div>

## 5. Ingrédients

### 5.1 Ingredients

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| ingredient_id | SERIAL | PRIMARY KEY | Identifiant unique |
| name | VARCHAR(50) | NOT NULL | Nom de l'ingrédient |
| category_id | INTEGER | NOT NULL, FK → Categories | Catégorie pour liste de courses |

### 5.2 Ingredient_units

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| ingredient_id | INTEGER | PRIMARY KEY, FK → Ingredients | Ingrédient |
| unit_id | INTEGER | PRIMARY KEY, FK → Units | Unité autorisée |

**Usage :** Définit les unités autorisées pour chaque ingrédient.

### 5.3 Recipe_ingredients

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette |
| ingredient_id | INTEGER | PRIMARY KEY, FK → Ingredients | Ingrédient |
| quantity | NUMERIC(10,2) | NOT NULL | Quantité |
| unit_id | INTEGER | NOT NULL, FK → Units | Unité de mesure |

**Contrainte :** FK(ingredient_id, unit_id) → Ingredient_units

<div style="page-break-after:always"></div>

## 6. Avis et signalements

### 6.1 Reviews

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| reviews_id | SERIAL | PRIMARY KEY | Identifiant unique |
| quality_rating | INTEGER | CHECK (1-5 ou NULL) | Note qualité |
| perceived_difficulty | INTEGER | CHECK (1-5 ou NULL) | Difficulté perçue |
| comment_text | TEXT |  | Commentaire |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| is_edited | BOOLEAN | DEFAULT FALSE | Avis modifié |
| recipe_id | INTEGER | NOT NULL, FK → Recipes | Recette concernée |
| user_id | INTEGER | NOT NULL, FK → Users | Auteur de l'avis |

**Contraintes :**
- UNIQUE(recipe_id, user_id) : un seul avis par utilisateur par recette
- CHECK : au moins un champ rempli (quality_rating, perceived_difficulty ou comment_text)

### 6.2 Recipe_reports

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette signalée |
| user_id | INTEGER | PRIMARY KEY, FK → Users | Auteur du signalement |
| reason | TEXT | NOT NULL | Motif du signalement |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date du signalement |

### 6.3 Review_reports

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| reviews_id | INTEGER | PRIMARY KEY, FK → Reviews | Commentaire signalé |
| user_id | INTEGER | PRIMARY KEY, FK → Users | Auteur du signalement |
| reason | TEXT | NOT NULL | Motif du signalement |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date du signalement |

<div style="page-break-after:always"></div>

## 7. Relations utilisateur-recette

### 7.1 Recipe_tags

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette |
| tag_id | INTEGER | PRIMARY KEY, FK → Tags | Tag |

### 7.2 User_favorites

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette favorite |
| user_id | INTEGER | PRIMARY KEY, FK → Users | Utilisateur |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date d'ajout |

<div style="page-break-after:always"></div>

## 8. Listes de courses

### 8.1 Shopping_lists

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| list_id | SERIAL | PRIMARY KEY | Identifiant unique |
| name | VARCHAR(100) | NOT NULL | Nom de la liste |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de création |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Date de modification |
| user_id | INTEGER | NOT NULL, FK → Users | Propriétaire de la liste |

### 8.2 Shopping_lists_recipes

| Attribut | Type | Contraintes | Description |
|----------|------|-------------|-------------|
| recipe_id | INTEGER | PRIMARY KEY, FK → Recipes | Recette |
| list_id | INTEGER | PRIMARY KEY, FK → Shopping_lists | Liste de courses |
| servings | INTEGER | NOT NULL, DEFAULT 4 | Nombre de portions |

<div style="page-break-after:always"></div>

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*
