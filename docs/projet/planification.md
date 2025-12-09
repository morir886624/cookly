---
title: Planification
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Planification  - Projet CDA - Page ${pageNo} / ${totalPages}
---


# Planification

---

**Date de création :** [08/12/2025] - [M. MORIR] 
**Date de modification :** [09/12/2025] - [M. MORIR] 
**Matière :** Documentation  

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document planifie la **phase 2** du projet : **diagramme de GANTT**, **planification GitLab** (tickets & milestones), **tâches d'autoformation** et **préparation des rendus**.

### 1.1 Résumé des grandes phases (milestones)

- **M1 - Conception et design** 
- **M2 - Setup React & composants de base**
- **M3 - Composants avancés & Organismes**
- **M4 - Pages & intégration**


<div style="page-break-after:always"></div>


## 2. Diagramme de GANTT

> **Note** : Faute de durées explicites, chaque tâche est représentée comme **jalon (milestone)** placé à sa **date d’échéance**.  
> Les **dépendances** sont documentées dans la section GitLab (table des issues), pour garder un Diagramme de GANTT valide et lisible.

### Explications par milestone

#### M1 – Conception et design
- **Objectif :** Définir la base conceptuelle et visuelle du projet.
- **Contenu :**
  - Modélisation des données : MCD, MLD, MPD, script SQL.
  - Design graphique : charte graphique, wireframes, maquettes haute fidélité.
  - Architecture technique : définir l’architecture frontend React.
  - Documentation : dossier d’analyse complet.
- **Importance :** Pose les fondations techniques et visuelles avant tout développement.

![Diagramme GANTT - M1](./media/M1-Conception&Design.png)
---

#### M2 – Setup React & composants de base
- **Objectif :** Mettre en place l’environnement et les briques fondamentales du frontend.
- **Contenu :**
  - Structure : organisation des dossiers (Atomic Design).
  - Routing & Layout : React Router, système de Layout.
  - Gestion d’état : Context API ou Zustand.
  - Composants de base : Atoms et Molecules.
- **Importance :** Garantir un socle propre et réutilisable pour les développements futurs.

![Diagramme GANTT - M2](./media/M2-SetupReact&Composantsdebase.png)
---


#### M3 – Composants avancés & Organismes
- **Objectif :** Développer les composants complexes pour les pages.
- **Contenu :**
  - Composants clés : RecipeCard, RecipeGrid, formulaires d’authentification, formulaire recette.
  - Fonctionnalités avancées : Panier, CommentSection, RatingSystem.
- **Importance :** Ces composants sont les blocs fonctionnels qui alimenteront les pages finales.

![Diagramme GANTT - M3](./media/M3-ComposantsAvancés&Organismes.png)
---

#### M4 – Pages & intégration
- **Objectif :** Intégrer tous les composants dans des pages complètes et rendre l’application fonctionnelle.
- **Contenu :**
  - Pages principales : Accueil, détail recette, authentification, création/édition recette, panier, profil.
  - Données mockées : création et intégration pour simuler le fonctionnement.
  - Tests & finalisation : responsiveness, accessibilité, corrections et polish final (Rendu 5).
- **Importance :** Phase où l’application devient utilisable et prête pour la livraison.

![Diagramme GANTT - M4](./media/M4-Pages&Intégration.png)
---


## 3. Planification GitLab : Étapes et organisation collaborative

### 3.1 Contexte
Nous sommes **quatre membres** (T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH) travaillant **ensemble** sur ce projet.  
La planification GitLab est conçue pour :
- **Structurer le travail en milestones** (M1 → M4).
- **Créer des issues (tickets)** pour chaque tâche identifiée dans le diagramme de GANTT.
- **Assurer la traçabilité** : chaque étape est liée au **rendu précédent**, garantissant une progression logique.

---

### 3.2 Organisation des étapes dans GitLab
- **Milestones** : Chaque grande phase du projet (M1 à M4) est créée comme **milestone GitLab**.
- **Issues** : Chaque tâche est une **issue** associée à son milestone, avec :
  - **Titre clair** (ex. : « Créer le MCD »).
  - **Échéance** (date exacte du GANTT).
  - **Labels** (domaines : Recettes, Auth, etc.).
  - **Dépendances** (issues liées pour respecter l’ordre logique).
- **Workflow collaboratif** :
  - Les issues sont **assignées** aux membres selon leurs compétences.
  - Les **rendus** (livrables) servent de jalons pour valider la fin d’une étape avant de passer à la suivante.

---

### 3.3 Étapes principales et logique des rendus
 **M1 – Conception et design**  
  Prépare les bases (modèles, charte graphique, maquettes).
  **Capture GitLab :** Vue des milestones créées pour M1.
![Milestones GitLab](./media/M1Gitlab.png)
---
 **M2 – Setup React & composants de base**  
  Mise en place technique et composants fondamentaux.  
  Dépend des livrables M1 pour démarrer.
  **Capture GitLab :** Vue des milestones créées pour M2.
  ![Milestones GitLab](./media/M2Gitlab.png)
  ---
 **M3 – Composants avancés & Organismes**  
  Développement des fonctionnalités complexes.  
  Nécessite la structure et les composants de M2.
  **Capture GitLab :** Vue des milestones créées pour M3.
  ![Milestones GitLab](./media/M3Gitlab.png)
---
 **M4 – Pages & intégration**  
  Intégration finale, tests et polish.
  **Capture GitLab :** Vue des milestones créées pour M4.
![Milestones GitLab](./media/M4Gitlab.png)

---