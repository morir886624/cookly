# Guide d'import GitLab - Projet Batch Cooking

**Version mise à jour** : Planning ajusté au 9 décembre 2025

Ce document vous guide pour créer tous les labels, milestones et tickets dans GitLab.

## 📋 Vue d'ensemble

- **35 tâches** réparties sur 4 milestones
- **Période** : 9 décembre 2025 → 21 janvier 2026
- **Temps total estimé** : ~247 heures

---

## 🏷️ Étape 1 : Créer les labels

**Navigation** : Projet GitLab → Manage → Labels → New label

### Labels par type (categorie::)

| Nom | Description | Couleur |
|-----|-------------|---------|
| `categorie::conception` | Modélisation et architecture | `#1f77b4` (bleu) |
| `categorie::design` | Charte graphique et maquettes | `#e377c2` (rose) |
| `categorie::composant` | Composants React réutilisables | `#2ca02c` (vert) |
| `categorie::page` | Pages complètes | `#9467bd` (violet) |
| `categorie::documentation` | Documentation technique | `#8c564b` (marron) |
| `categorie::infrastructure` | Configuration et setup | `#7f7f7f` (gris) |

### Labels par domaine fonctionnel (fonctionnalite::)

| Nom | Description | Couleur |
|-----|-------------|---------|
| `fonctionnalite::auth` | Authentification | `#d62728` (rouge) |
| `fonctionnalite::recettes` | Gestion des recettes | `#ff7f0e` (orange) |
| `fonctionnalite::recherche` | Recherche et filtres | `#bcbd22` (jaune) |
| `fonctionnalite::liste-courses` | Liste de courses | `#17becf` (cyan) |
| `fonctionnalite::moderation` | Modération | `#9edae5` (bleu clair) |
| `fonctionnalite::profil` | Profil utilisateur | `#c5b0d5` (violet clair) |

### Labels de statut (status::)

| Nom | Description | Couleur |
|-----|-------------|---------|
| `status::a-faire` | Tâche non démarrée | `#e0e0e0` (gris clair) |
| `status::en-cours` | Tâche en cours | `#ffd700` (or) |
| `status::en-revue` | En code review | `#4169e1` (bleu royal) |
| `status::bloque` | Tâche bloquée | `#dc143c` (rouge foncé) |

### Labels de priorité

| Nom | Description | Couleur |
|-----|-------------|---------|
| `P0::critique` | Bloquant, priorité maximale | `#ff0000` (rouge vif) |
| `P1::haute` | Priorité haute | `#ff6600` (orange foncé) |
| `P2::moyenne` | Priorité moyenne | `#ffcc00` (jaune) |
| `P3::basse` | Priorité basse | `#00cc00` (vert clair) |

---

## 🎯 Étape 2 : Créer les milestones

**Navigation** : Projet GitLab → Plan → Milestones → New milestone

### Milestone 1 - Conception & Design

- **Titre** : `M1 - Conception & Design`
- **Description** : Modélisation BDD, charte graphique, wireframes, architecture React, diagrammes UML, dossier d'analyse
- **Start date** : 2025-12-09
- **Due date** : 2026-01-09

### Milestone 2 - Setup React & Composants de base

- **Titre** : `M2 - Setup React & Composants de base`
- **Description** : Configuration environnement, init React, structure Atomic Design, composants atoms/molecules, layout
- **Start date** : 2026-01-10
- **Due date** : 2026-01-14

### Milestone 3 - Composants avancés & Organismes

- **Titre** : `M3 - Composants avancés & Organismes`
- **Description** : RecipeCard, RecipeGrid, formulaires (auth, recette), panier, commentaires, notation
- **Start date** : 2026-01-15
- **Due date** : 2026-01-18

### Milestone 4 - Pages & Intégration

- **Titre** : `M4 - Pages & Intégration`
- **Description** : Pages complètes, données mockées, intégration, tests responsive/accessibilité, polish final
- **Start date** : 2026-01-19
- **Due date** : 2026-01-21

---

## 📝 Étape 3 : Créer les tickets

**Navigation** : Projet GitLab → Plan → Issues → New issue

Pour chaque ticket ci-dessous :
1. Copie le **Titre**
2. Copie la **Description** complète (tout le bloc markdown)
3. Assigne les **Labels** indiqués
4. Sélectionne le **Milestone**
5. Définis la **Due date**
6. Définis le **Weight** (temps estimé)

---

## M1 - 9 tâches

### Ticket #1 : Créer le MCD (Modèle Conceptuel de Données)

**Titre** : Créer le MCD (Modèle Conceptuel de Données)

**Description** :
```markdown
## Objectif

Créer le Modèle Conceptuel de Données pour l'application de batch cooking.

## Critères d'acceptation

- [ ] Toutes les entités identifiées (User, Recipe, Ingredient, ShoppingList, Comment, Rating, etc.)
- [ ] Relations et cardinalités définies et validées
- [ ] Attributs principaux listés pour chaque entité
- [ ] Diagramme créé avec un outil adapté (Draw.io, Lucidchart, etc.)
- [ ] Validation collective de l'équipe

## Dépendances

Aucune

## Ressources

Cahier des charges (section modélisation), Cours Merise/MCD

---

**Temps estimé:** 8h
**Milestone:** M1
```

**Labels** : `conception`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-11

**Weight** : 8

---

### Ticket #2 : Créer le MLD (Modèle Logique de Données)

**Titre** : Créer le MLD (Modèle Logique de Données)

**Description** :
```markdown
## Objectif

Transformer le MCD en Modèle Logique de Données.

## Critères d'acceptation

- [ ] Toutes les entités transformées en tables
- [ ] Clés primaires définies
- [ ] Clés étrangères identifiées avec les bonnes relations
- [ ] Types de données précisés (texte, entier, date, etc.)
- [ ] Règles de gestion respectées

## Dépendances

#1 (Créer le MCD)

---

**Temps estimé:** 6h
**Milestone:** M1
```

**Labels** : `conception`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-13

**Weight** : 6

---

### Ticket #3 : Créer le MPD et script SQL PostgreSQL

**Titre** : Créer le MPD et script SQL PostgreSQL

**Description** :
```markdown
## Objectif

Créer le Modèle Physique de Données et le script SQL de création de la base PostgreSQL.

## Critères d'acceptation

- [ ] Script SQL complet de création des tables
- [ ] Contraintes d'intégrité définies (NOT NULL, UNIQUE, CHECK)
- [ ] Clés étrangères avec CASCADE ou RESTRICT selon les cas
- [ ] Index identifiés pour les performances
- [ ] Script testé et fonctionnel sur PostgreSQL
- [ ] Script placé dans /backend/database/migrations/

## Dépendances

#2 (Créer le MLD)

---

**Temps estimé:** 8h
**Milestone:** M1
```

**Labels** : `conception`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-18

**Weight** : 8

---

### Ticket #4 : Définir la charte graphique

**Titre** : Définir la charte graphique

**Description** :
```markdown
## Objectif

Créer l'identité visuelle complète de l'application.

## Critères d'acceptation

- [ ] Palette de couleurs définie (primaire, secondaire, neutre, états)
- [ ] Typographies choisies (titres, corps de texte, code si besoin)
- [ ] Logo/nom finalisé
- [ ] Système de spacing/grille (8px, 16px, etc.)
- [ ] Composants de base stylisés (boutons, inputs, cards)
- [ ] Document de charte accessible à toute l'équipe (PDF ou Figma)

## Dépendances

Aucune

## Ressources

Inspiration : sites de recettes modernes, Material Design, Tailwind UI. Outils : Figma, Coolors.co, Google Fonts

---

**Temps estimé:** 10h
**Milestone:** M1
```

**Labels** : `design`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-13

**Weight** : 10

---

### Ticket #5 : Créer les wireframes basse fidélité

**Titre** : Créer les wireframes basse fidélité

**Description** :
```markdown
## Objectif

Créer les wireframes (maquettes basse fidélité) des pages principales.

## Critères d'acceptation

- [ ] Page d'accueil / liste recettes wireframée
- [ ] Page détail recette wireframée
- [ ] Formulaire création recette wireframé
- [ ] Page panier / liste de courses wireframée
- [ ] Pages authentification wireframées (login, signup, reset)
- [ ] Page profil utilisateur wireframée
- [ ] Navigation globale définie (header, footer, menu mobile)
- [ ] Wireframes pour mobile ET desktop
- [ ] Flux de navigation défini
- [ ] Validation par l'équipe

## Dépendances

#4 (Définir la charte graphique)

## Ressources

Outils : Figma, Balsamiq, ou papier-crayon puis scan

---

**Temps estimé:** 12h
**Milestone:** M1
```

**Labels** : `design`, `P1::haute`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-18

**Weight** : 12

---

### Ticket #6 : Créer les maquettes haute fidélité Figma

**Titre** : Créer les maquettes haute fidélité Figma

**Description** :
```markdown
## Objectif

Créer les maquettes détaillées et finales dans Figma.

## Critères d'acceptation

- [ ] Toutes les pages principales maquettées (accueil, détail, formulaires, auth, panier, profil)
- [ ] Responsive : versions mobile, tablette, desktop
- [ ] Charte graphique appliquée de manière cohérente
- [ ] États des composants définis (hover, active, disabled, error)
- [ ] Prototype cliquable pour tester la navigation
- [ ] Validation par l'équipe avant développement

## Dépendances

#5 (Créer les wireframes basse fidélité)

## Ressources

Figma, charte graphique validée, wireframes

---

**Temps estimé:** 20h
**Milestone:** M1
```

**Labels** : `design`, `P2::moyenne`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-26

**Weight** : 20

---

### Ticket #7 : Définir l'architecture frontend React

**Titre** : Définir l'architecture frontend React

**Description** :
```markdown
## Objectif

Définir l'architecture technique du frontend React.

## Critères d'acceptation

- [ ] Structure des dossiers définie selon Atomic Design
- [ ] Décision sur la gestion d'état (Context API vs Zustand)
- [ ] Stratégie de routing avec React Router v6
- [ ] Conventions de nommage des fichiers et composants
- [ ] Stratégie de styling (CSS Modules vs Tailwind vs autre)
- [ ] Document d'architecture créé dans /docs/technique/architecture.md

## Dépendances

Aucune

## Ressources

Best practices React, Atomic Design, documentation React Router

---

**Temps estimé:** 6h
**Milestone:** M1
```

**Labels** : `conception`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2025-12-21

**Weight** : 6

---

### Ticket #8 : Créer les diagrammes UML

**Titre** : Créer les diagrammes UML

**Description** :
```markdown
## Objectif

Créer les diagrammes UML nécessaires au projet.

## Critères d'acceptation

- [ ] Diagramme de cas d'utilisation complet
- [ ] Diagrammes de séquence pour les flux principaux (création recette, génération liste courses, authentification)
- [ ] Diagramme de classes
- [ ] Diagramme de contexte statique
- [ ] Diagrammes exportés et intégrés dans la documentation

## Dépendances

#1, #2, #3 (Modélisation BDD)

## Ressources

PlantUML, Draw.io, Lucidchart, ou autre outil UML

---

**Temps estimé:** 12h
**Milestone:** M1
```

**Labels** : `conception`, `P1::haute`, `a-faire`

**Milestone** : M1

**Due date** : 2026-01-03

**Weight** : 12

---

### Ticket #9 : Rédiger le dossier d'analyse complet

**Titre** : Rédiger le dossier d'analyse complet

**Description** :
```markdown
## Objectif

Rédiger le dossier d'analyse complet pour le Rendu 4.

## Critères d'acceptation

- [ ] Modélisation fonctionnelle (cas d'utilisation, séquences, activités)
- [ ] Modélisation statique (classes, contexte statique)
- [ ] Dictionnaire des données
- [ ] Spécification de l'API REST (routes, méthodes, formats)
- [ ] Maquettes intégrées
- [ ] Logique de navigation
- [ ] Document exporté en PDF et déposé sur Teams avant le 09/01/2026

## Dépendances

#1, #2, #3, #4, #5, #6, #7, #8

## Ressources

Tous les livrables précédents de M1

## Notes

RENDU 4 - Date limite : 09/01/2026

---

**Temps estimé:** 10h
**Milestone:** M1
```

**Labels** : `documentation`, `P0::critique`, `a-faire`

**Milestone** : M1

**Due date** : 2026-01-09

**Weight** : 10

---

## M2 - 9 tâches

### Ticket #10 : Configurer l'environnement de développement

**Titre** : Configurer l'environnement de développement

**Description** :
```markdown
## Objectif

Configurer l'environnement de développement complet pour le projet.

## Critères d'acceptation

- [ ] WSL/Multipass/Linux configuré et fonctionnel
- [ ] Node.js LTS installé
- [ ] PostgreSQL installé et accessible
- [ ] Git configuré avec SSH
- [ ] VS Code avec extensions React installées
- [ ] Documentation de la procédure dans /docs/technique/installations.md

## Dépendances

Aucune

## Ressources

Documentation Node.js, PostgreSQL, VS Code

## Notes

Chaque membre doit configurer son propre environnement

---

**Temps estimé:** 4h
**Milestone:** M2
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-10

**Weight** : 4

---

### Ticket #11 : Initialiser le projet React avec Vite

**Titre** : Initialiser le projet React avec Vite

**Description** :
```markdown
## Objectif

Initialiser le projet React avec Vite et nettoyer le boilerplate.

## Critères d'acceptation

- [ ] Projet créé avec npm create vite@latest frontend -- --template react
- [ ] Boilerplate nettoyé (App.css, logo.svg inutiles supprimés)
- [ ] Application de base qui démarre sans erreur (npm run dev)
- [ ] README.md mis à jour avec les commandes de base
- [ ] Premier commit sur la branche develop

## Dépendances

#10 (Configurer environnement)

## Ressources

Documentation Vite

---

**Temps estimé:** 2h
**Milestone:** M2
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-10

**Weight** : 2

---

### Ticket #12 : Configurer ESLint et Prettier

**Titre** : Configurer ESLint et Prettier

**Description** :
```markdown
## Objectif

Configurer ESLint et Prettier pour garantir la qualité du code.

## Critères d'acceptation

- [ ] ESLint configuré avec les règles React recommandées
- [ ] Prettier configuré et intégré sans conflits avec ESLint
- [ ] VS Code configuré pour auto-format à la sauvegarde
- [ ] Scripts npm lint et format fonctionnels
- [ ] Configuration conforme aux guidelines Alsacréation

## Dépendances

#11 (Initialiser projet React)

## Ressources

Guidelines Alsacréation JavaScript, documentation ESLint/Prettier

---

**Temps estimé:** 2h
**Milestone:** M2
```

**Labels** : `infrastructure`, `P1::haute`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-11

**Weight** : 2

---

### Ticket #13 : Structurer les dossiers selon Atomic Design

**Titre** : Structurer les dossiers selon Atomic Design

**Description** :
```markdown
## Objectif

Créer la structure de dossiers selon les principes d'Atomic Design.

## Critères d'acceptation

- [ ] Dossiers créés : components/{atoms, molecules, organisms, templates}
- [ ] Dossiers créés : pages, services, hooks, context, styles, utils, assets, data
- [ ] Fichiers .gitkeep dans les dossiers vides
- [ ] README.md dans chaque dossier expliquant son rôle
- [ ] Structure documentée dans /docs/technique/architecture.md

## Dépendances

#11 (Initialiser projet React)

## Ressources

Documentation Atomic Design, architecture définie en M1

---

**Temps estimé:** 2h
**Milestone:** M2
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-11

**Weight** : 2

---

### Ticket #14 : Configurer React Router

**Titre** : Configurer React Router

**Description** :
```markdown
## Objectif

Mettre en place React Router v6 avec toutes les routes principales.

## Critères d'acceptation

- [ ] React Router v6 installé
- [ ] Routes principales définies : /, /recipes, /recipes/:id, /recipes/new, /login, /signup, /cart, /profile
- [ ] Layout de navigation intégré
- [ ] Page 404 configurée
- [ ] Navigation fonctionnelle entre les pages (même vides)
- [ ] Composants de page créés (vides pour l'instant)

## Dépendances

#13 (Structurer dossiers)

## Ressources

Documentation React Router v6

---

**Temps estimé:** 3h
**Milestone:** M2
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-12

**Weight** : 3

---

### Ticket #15 : Mettre en place la gestion d'état

**Titre** : Mettre en place la gestion d'état

**Description** :
```markdown
## Objectif

Mettre en place la solution de gestion d'état choisie (Context API ou Zustand).

## Critères d'acceptation

- [ ] Décision Context API vs Zustand prise et documentée
- [ ] AuthContext créé (ou équivalent Zustand) pour gérer l'authentification
- [ ] CartContext créé (ou équivalent) pour gérer le panier
- [ ] Hooks personnalisés useAuth et useCart fonctionnels
- [ ] Tests basiques de l'état global
- [ ] Documentation dans /docs/technique/architecture.md

## Dépendances

#13 (Structurer dossiers)

## Ressources

Documentation Context API et/ou Zustand

---

**Temps estimé:** 4h
**Milestone:** M2
```

**Labels** : `infrastructure`, `auth`, `P1::haute`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-13

**Weight** : 4

---

### Ticket #16 : Créer les composants Atoms

**Titre** : Créer les composants Atoms

**Description** :
```markdown
## Objectif

Créer les composants atomiques (atoms) de base réutilisables.

## Critères d'acceptation

- [ ] Button : variants (primary, secondary, danger), sizes (sm, md, lg), état disabled
- [ ] Input : types (text, email, password, number, textarea)
- [ ] Label : composant label accessible
- [ ] Badge : pour tags et statuts
- [ ] Tous dans /components/atoms/
- [ ] Props documentées avec PropTypes ou TypeScript
- [ ] Accessibilité ARIA respectée
- [ ] Styles basés sur la charte graphique

## Dépendances

#13 (Structurer dossiers)

## Ressources

Charte graphique, maquettes Figma, guidelines accessibilité

---

**Temps estimé:** 8h
**Milestone:** M2
```

**Labels** : `composant`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-13

**Weight** : 8

---

### Ticket #17 : Créer les composants Molecules

**Titre** : Créer les composants Molecules

**Description** :
```markdown
## Objectif

Créer les composants moléculaires combinant plusieurs atoms.

## Critères d'acceptation

- [ ] FormField : combinaison Label + Input + message d'erreur
- [ ] SearchBar : input de recherche avec icône
- [ ] Card : carte générique réutilisable
- [ ] Tous dans /components/molecules/
- [ ] Réutilisent les composants Atoms
- [ ] Gestion des états (loading, error, success)
- [ ] Responsive

## Dépendances

#16 (Créer composants Atoms)

## Ressources

Composants Atoms, maquettes

---

**Temps estimé:** 10h
**Milestone:** M2
```

**Labels** : `composant`, `recherche`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-14

**Weight** : 10

---

### Ticket #18 : Créer le système de Layout

**Titre** : Créer le système de Layout

**Description** :
```markdown
## Objectif

Créer les composants de layout (Header, Footer, Container, MainLayout).

## Critères d'acceptation

- [ ] Header : logo, navigation principale, menu utilisateur
- [ ] Footer : liens, copyright
- [ ] Container : wrapper responsive avec max-width
- [ ] MainLayout : structure globale Header + children + Footer
- [ ] Navigation responsive (menu burger sur mobile)
- [ ] Accessibilité : navigation au clavier, skip links
- [ ] Intégré dans React Router

## Dépendances

#16 (Créer composants Atoms), #14 (React Router)

## Ressources

Maquettes, charte graphique, guidelines accessibilité

---

**Temps estimé:** 8h
**Milestone:** M2
```

**Labels** : `composant`, `P0::critique`, `a-faire`

**Milestone** : M2

**Due date** : 2026-01-14

**Weight** : 8

---

## M3 - 7 tâches

### Ticket #19 : Créer le composant RecipeCard

**Titre** : Créer le composant RecipeCard

**Description** :
```markdown
## Objectif

Créer le composant carte de recette pour l'affichage en grille.

## Critères d'acceptation

- [ ] Affiche : image ou placeholder, titre, note étoiles, difficulté, temps préparation + cuisson
- [ ] Affiche les tags et badges (officiel, sponsored)
- [ ] Cliquable vers la page détail
- [ ] Responsive (adapté mobile/desktop)
- [ ] Effet hover approprié
- [ ] Props documentées

## Dépendances

#16, #17 (Composants Atoms et Molecules)

## Ressources

Maquettes Figma, composants Atoms/Molecules

---

**Temps estimé:** 6h
**Milestone:** M3
```

**Labels** : `composant`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-15

**Weight** : 6

---

### Ticket #20 : Créer RecipeGrid avec filtres

**Titre** : Créer RecipeGrid avec filtres

**Description** :
```markdown
## Objectif

Créer la grille de recettes avec système de filtres complet.

## Critères d'acceptation

- [ ] Grille responsive de RecipeCard
- [ ] Filtres cumulables : recherche textuelle, tags multi-sélection, difficulté 1-5, note qualité 1-5, temps préparation
- [ ] Option recettes officielles uniquement
- [ ] Tri : récentes, mieux notées, plus faciles
- [ ] Pagination ou infinite scroll
- [ ] État des filtres dans URL query params
- [ ] Message si aucun résultat
- [ ] Performance optimisée (debounce sur recherche)

## Dépendances

#19 (Créer RecipeCard)

## Ressources

Maquettes, RecipeCard

---

**Temps estimé:** 8h
**Milestone:** M3
```

**Labels** : `composant`, `recettes`, `recherche`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-16

**Weight** : 8

---

### Ticket #21 : Créer les formulaires d'authentification

**Titre** : Créer les formulaires d'authentification

**Description** :
```markdown
## Objectif

Créer les formulaires LoginForm, SignupForm, ResetPasswordForm.

## Critères d'acceptation

- [ ] LoginForm : email + password
- [ ] SignupForm : pseudo, email, password, confirmation password
- [ ] ResetPasswordForm : email
- [ ] Validation client : email valide, mot de passe 12+ caractères avec majuscule/minuscule/chiffre/spécial, confirmation identique
- [ ] Messages d'erreur clairs et contextuels
- [ ] États loading, error, success
- [ ] Accessibilité (labels, ARIA)
- [ ] Bouton désactivé tant que formulaire invalide
- [ ] Mock API avec setTimeout pour simuler l'attente

## Dépendances

#17 (Composants Molecules)

## Ressources

Maquettes, FormField, politique de mot de passe du cahier des charges

---

**Temps estimé:** 10h
**Milestone:** M3
```

**Labels** : `composant`, `auth`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-17

**Weight** : 10

---

### Ticket #22 : Créer le formulaire de création/édition de recette

**Titre** : Créer le formulaire de création/édition de recette

**Description** :
```markdown
## Objectif

Créer le formulaire complet de création et édition de recette.

## Critères d'acceptation

- [ ] Champs : titre, description, temps préparation/cuisson, portions, difficulté 1-5, tags multi-sélection
- [ ] Upload photo avec preview
- [ ] Liste ingrédients dynamique : ingrédient (select normalisé), quantité, unité, boutons +/-
- [ ] Liste étapes dynamique ordonnables (drag & drop optionnel)
- [ ] Champ conseils/astuces
- [ ] Bouton Sauvegarder brouillon
- [ ] Mode création (vide) vs édition (pré-rempli)
- [ ] Validation complète avant soumission
- [ ] États loading/error/success

## Dépendances

#17 (Composants Molecules)

## Ressources

Maquettes, cahier des charges (structure recette), composants FormField

---

**Temps estimé:** 12h
**Milestone:** M3
```

**Labels** : `composant`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-18

**Weight** : 12

---

### Ticket #23 : Créer le composant Panier/ShoppingCart

**Titre** : Créer le composant Panier/ShoppingCart

**Description** :
```markdown
## Objectif

Créer le composant panier avec gestion des recettes sélectionnées.

## Critères d'acceptation

- [ ] Liste des recettes ajoutées au panier
- [ ] Ajuster le nombre de portions par recette (spinner)
- [ ] Bouton retirer une recette
- [ ] Bouton Générer la liste de courses
- [ ] Persistance : localStorage pour visiteurs, BDD simulée pour utilisateurs connectés
- [ ] Badge dans le header avec nombre de recettes
- [ ] État global (Context/Zustand)
- [ ] Vide état avec message approprié

## Dépendances

#15 (Gestion d'état), #17 (Composants Molecules)

## Ressources

Maquettes, CartContext/store

---

**Temps estimé:** 8h
**Milestone:** M3
```

**Labels** : `composant`, `liste-courses`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-18

**Weight** : 8

---

### Ticket #24 : Créer le composant CommentSection

**Titre** : Créer le composant CommentSection

**Description** :
```markdown
## Objectif

Créer la section commentaires pour les pages recettes.

## Critères d'acceptation

- [ ] Affichage des commentaires existants
- [ ] Formulaire d'ajout (si utilisateur connecté)
- [ ] Possibilité de modifier/supprimer son propre commentaire
- [ ] Indication 'modifié le...' si applicable
- [ ] Bouton Signaler (pour tous)
- [ ] Tri : récents en premier
- [ ] Validation : commentaire non vide
- [ ] États : loading, error, empty (aucun commentaire)
- [ ] Pagination si beaucoup de commentaires

## Dépendances

#15 (Gestion d'état), #17 (Composants Molecules)

## Ressources

Maquettes, AuthContext

---

**Temps estimé:** 6h
**Milestone:** M3
```

**Labels** : `composant`, `recettes`, `moderation`, `P2::moyenne`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-18

**Weight** : 6

---

### Ticket #25 : Créer le composant RatingSystem

**Titre** : Créer le composant RatingSystem

**Description** :
```markdown
## Objectif

Créer le système de notation qualité + difficulté.

## Critères d'acceptation

- [ ] Affichage note moyenne étoiles (qualité)
- [ ] Affichage difficulté moyenne avec indication '(basé sur X avis)'
- [ ] Formulaire notation (si connecté et pas déjà noté) : note qualité 1-5, difficulté perçue 1-5
- [ ] Mode lecture seule vs interactif selon contexte
- [ ] Animation survol étoiles
- [ ] Un seul vote par utilisateur par recette
- [ ] Mise à jour en temps réel après vote

## Dépendances

#15 (Gestion d'état), #16 (Composants Atoms)

## Ressources

Maquettes, cahier des charges (système notation)

---

**Temps estimé:** 4h
**Milestone:** M3
```

**Labels** : `composant`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M3

**Due date** : 2026-01-18

**Weight** : 4

---

## M4 - 10 tâches

### Ticket #26 : Créer la page d'accueil / liste recettes

**Titre** : Créer la page d'accueil / liste recettes

**Description** :
```markdown
## Objectif

Créer la page d'accueil avec liste et filtres de recettes.

## Critères d'acceptation

- [ ] Hero section avec SearchBar
- [ ] Filtres (sidebar ou top bar selon responsive)
- [ ] RecipeGrid avec toutes les recettes
- [ ] Bouton Ajouter au panier sur chaque carte
- [ ] Responsive mobile/desktop
- [ ] États : loading, empty, error
- [ ] Navigation vers détail recette fonctionnelle

## Dépendances

#20 (RecipeGrid), #18 (Layout)

## Ressources

Maquettes, RecipeGrid, composants Layout

---

**Temps estimé:** 6h
**Milestone:** M4
```

**Labels** : `page`, `recettes`, `recherche`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-19

**Weight** : 6

---

### Ticket #27 : Créer la page détail recette

**Titre** : Créer la page détail recette

**Description** :
```markdown
## Objectif

Créer la page détail complète d'une recette.

## Critères d'acceptation

- [ ] Image principale, titre, auteur, date
- [ ] Badges (officiel, sponsored)
- [ ] Infos rapides : temps, portions, difficulté, note
- [ ] Bouton Ajouter au panier avec sélecteur portions
- [ ] Liste ingrédients (ajustable selon portions)
- [ ] Étapes de préparation numérotées
- [ ] Section conseils/astuces si présents
- [ ] RatingSystem intégré
- [ ] CommentSection intégrée
- [ ] Responsive
- [ ] Gestion 404 si recette introuvable
- [ ] Breadcrumb pour navigation

## Dépendances

#24 (CommentSection), #25 (RatingSystem), #18 (Layout)

## Ressources

Maquettes, RatingSystem, CommentSection, RecipeCard

---

**Temps estimé:** 8h
**Milestone:** M4
```

**Labels** : `page`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-20

**Weight** : 8

---

### Ticket #28 : Créer les pages d'authentification

**Titre** : Créer les pages d'authentification

**Description** :
```markdown
## Objectif

Créer les pages login, signup, reset password.

## Critères d'acceptation

- [ ] Page /login avec LoginForm + liens vers signup/reset
- [ ] Page /signup avec SignupForm + lien vers login
- [ ] Page /reset-password avec ResetPasswordForm
- [ ] AuthLayout simple et épuré
- [ ] Redirection automatique après succès (vers / ou page précédente)
- [ ] Messages de succès/erreur affichés
- [ ] Responsive

## Dépendances

#21 (Formulaires auth), #18 (Layout)

## Ressources

Maquettes, formulaires authentification

---

**Temps estimé:** 4h
**Milestone:** M4
```

**Labels** : `page`, `auth`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-20

**Weight** : 4

---

### Ticket #29 : Créer la page création/édition recette

**Titre** : Créer la page création/édition recette

**Description** :
```markdown
## Objectif

Créer la page de création et édition de recettes.

## Critères d'acceptation

- [ ] Formulaire de création/édition intégré
- [ ] Boutons Enregistrer / Annuler
- [ ] Indicateur 'En attente de validation' après soumission
- [ ] Route protégée (utilisateur connecté uniquement)
- [ ] Mode création : formulaire vide
- [ ] Mode édition : formulaire pré-rempli avec données existantes
- [ ] Message de succès après enregistrement
- [ ] Gestion des erreurs
- [ ] Responsive

## Dépendances

#22 (Formulaire recette), #18 (Layout), #15 (AuthContext)

## Ressources

Maquettes, formulaire recette

---

**Temps estimé:** 6h
**Milestone:** M4
```

**Labels** : `page`, `recettes`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-20

**Weight** : 6

---

### Ticket #30 : Créer la page panier et liste de courses

**Titre** : Créer la page panier et liste de courses

**Description** :
```markdown
## Objectif

Créer la page panier avec génération de liste de courses.

## Critères d'acceptation

- [ ] Section panier : recettes sélectionnées avec ajustement portions
- [ ] Bouton Générer la liste de courses
- [ ] Section liste générée : ingrédients consolidés triés par catégorie
- [ ] Checkboxes pour cocher les ingrédients achetés
- [ ] Boutons export PDF / envoi email (si temps)
- [ ] Calcul automatique des quantités selon portions choisies
- [ ] Persistance de la liste (localStorage ou BDD)
- [ ] États vide avec messages appropriés
- [ ] Responsive

## Dépendances

#23 (ShoppingCart), #18 (Layout)

## Ressources

Maquettes, composant ShoppingCart, cahier des charges (consolidation ingrédients)

---

**Temps estimé:** 6h
**Milestone:** M4
```

**Labels** : `page`, `liste-courses`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 6

---

### Ticket #31 : Créer la page profil utilisateur

**Titre** : Créer la page profil utilisateur

**Description** :
```markdown
## Objectif

Créer la page profil utilisateur.

## Critères d'acceptation

- [ ] Infos utilisateur : pseudo, email, avatar
- [ ] Section Mes recettes créées
- [ ] Section Recettes favorites
- [ ] Section Listes de courses sauvegardées
- [ ] Préférences : nombre de portions par défaut
- [ ] Boutons Modifier profil / Se déconnecter
- [ ] Route protégée (connecté uniquement)
- [ ] Responsive

## Dépendances

#18 (Layout), #15 (AuthContext)

## Ressources

Maquettes

---

**Temps estimé:** 4h
**Milestone:** M4
```

**Labels** : `page`, `profil`, `P2::moyenne`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 4

---

### Ticket #32 : Créer les données mockées

**Titre** : Créer les données mockées

**Description** :
```markdown
## Objectif

Créer un jeu de données mockées complet et cohérent.

## Critères d'acceptation

- [ ] Fichier JSON dans /frontend/src/data/mockData.js
- [ ] Utilisateurs : 5-10 avec différents rôles
- [ ] Ingrédients : 50-100 avec catégories et unités normalisées
- [ ] Recettes : 20-30 complètes avec variété (tags, difficultés, temps), quelques officielles/sponsored
- [ ] Commentaires et notes pour plusieurs recettes
- [ ] Listes de courses exemples
- [ ] Images : via Unsplash API ou Lorem Picsum
- [ ] Données cohérentes et réalistes
- [ ] Facilement importable

## Dépendances

Aucune

## Ressources

Cahier des charges (structure données), Unsplash, Lorem Picsum

---

**Temps estimé:** 6h
**Milestone:** M4
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 6

---

### Ticket #33 : Intégrer les données mockées dans toutes les pages

**Titre** : Intégrer les données mockées dans toutes les pages

**Description** :
```markdown
## Objectif

Intégrer les données mockées pour rendre l'application fonctionnelle.

## Critères d'acceptation

- [ ] Importer les données mockées dans les composants
- [ ] Fonctions mock pour simuler les appels API : fetchRecipes, fetchRecipeById, createRecipe, loginUser, etc.
- [ ] Délais artificiels (setTimeout) pour simuler la latence réseau
- [ ] Tous les flux utilisateur testés et fonctionnels : navigation, recherche, ajout panier, création recette, login
- [ ] Pas d'erreurs console
- [ ] Application utilisable de bout en bout

## Dépendances

#32 (Créer données mockées), toutes les pages créées (#26-#31)

## Ressources

mockData.js

---

**Temps estimé:** 4h
**Milestone:** M4
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 4

---

### Ticket #34 : Tests de responsiveness et accessibilité

**Titre** : Tests de responsiveness et accessibilité

**Description** :
```markdown
## Objectif

Tester et corriger le responsive et l'accessibilité sur toute l'application.

## Critères d'acceptation

- [ ] Test mobile (<768px), tablette (768-1024px), desktop (>1024px)
- [ ] Test rotation mobile (portrait/paysage)
- [ ] Navigation au clavier fonctionnelle (Tab, Enter, Esc)
- [ ] Contraste des couleurs vérifié (outil WebAIM)
- [ ] Balises sémantiques correctes (header, nav, main, footer, article, section)
- [ ] Alt text sur toutes les images
- [ ] Labels sur tous les formulaires
- [ ] Test lecteur d'écran (NVDA sur Windows, VoiceOver sur Mac)
- [ ] Score Lighthouse Accessibility > 90
- [ ] Corrections effectuées

## Dépendances

#33 (Intégration données mockées)

## Ressources

Chrome DevTools, Firefox DevTools, Lighthouse, axe DevTools, WCAG 2.1

---

**Temps estimé:** 4h
**Milestone:** M4
```

**Labels** : `infrastructure`, `P1::haute`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 4

---

### Ticket #35 : Corrections et polish final

**Titre** : Corrections et polish final

**Description** :
```markdown
## Objectif

Finaliser l'application frontend pour le Rendu 5.

## Critères d'acceptation

- [ ] Tous les bugs des tests précédents corrigés
- [ ] Cohérence visuelle vérifiée (spacing, couleurs, typographies)
- [ ] Optimisations performances : lazy loading des images, code splitting React.lazy
- [ ] Code nettoyé : supprimer console.log, commentaires inutiles, code mort
- [ ] README.md mis à jour : installation, commandes, structure projet, captures d'écran
- [ ] Préparation de la démo pour présentation
- [ ] Merge sur main et tag v1.0-frontend
- [ ] Livraison avant le 21/01/2026

## Dépendances

#34 (Tests responsive/accessibilité)

## Ressources

Checklist finale

## Notes

RENDU 5 - Date limite : 21/01/2026 - Frontend React finalisé

---

**Temps estimé:** 4h
**Milestone:** M4
```

**Labels** : `infrastructure`, `P0::critique`, `a-faire`

**Milestone** : M4

**Due date** : 2026-01-21

**Weight** : 4

---

---

## ✅ Vérification finale

Après avoir créé tous les tickets :

1. **Vérifier les labels** : tous les tickets doivent avoir au moins 3 labels (type + priorité + statut)
2. **Vérifier les milestones** : tous les tickets doivent être assignés à un milestone
3. **Vérifier les dates** : toutes les due dates doivent être définies
4. **Créer la vue Board** : Configure → Boards → New board → Grouper par Labels (status::)

## 🎉 Terminé !

Ton projet est maintenant prêt dans GitLab avec :
- ✅ 20 labels organisés par catégories
- ✅ 4 milestones avec dates
- ✅ 35 tickets détaillés et priorisés

**Prochaines étapes :**
1. Configure le Board Kanban
2. Assigne les tâches P0 à l'équipe
3. Commence par le M1 ! 🚀
