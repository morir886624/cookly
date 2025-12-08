---
title: Note de cadrage - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L.HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Note de cadrage - Projet CDA - Page ${pageNo} / ${totalPages}
---


# Note de cadrage

---

**Date de création :** 14/11/2025 - T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
**Date de modification :** 23/11/2025 - T. KARCHER 
**Matière :** Documentation  

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction



Ce document constitue la note de cadrage du projet d'application web de batch cooking. Il détaille la vision opérationnelle du projet : objectifs précis, livrables attendus, phasage, méthodologie et gestion des risques.

Cette note de cadrage s'appuie sur la charte de projet validée et servira de base à l'élaboration du cahier des charges et à la planification détaillée des travaux.



## 2. Contexte et enjeux détaillés



Dans le cadre de la formation CDA au CCI Campus, les étudiants sont confrontés à un rythme soutenu qui limite leur capacité à organiser une alimentation équilibrée. Le batch cooking, qui consiste à préparer plusieurs repas à l’avance, apparaît comme une solution adaptée pour gagner du temps, réduire les coûts et adopter une alimentation saine. 

Le projet s’inscrit dans plusieurs enjeux : 

- **Pédagogiques** : mise en pratique des compétences en développement web, gestion de projet, UX/UI et base de données. 

- **Sociaux** : encourager l’autonomie alimentaire et créer une communauté d’entraide. 

- **Techniques** : concevoir une application scalable, sécurisée et maintenable. 

- **Environnementaux** : réduire le gaspillage alimentaire par une meilleure planification 

## 3 Objectifs spécifiques et livrables principaux

### 3.1 Objectifs et bénéfices attendus

- Gain de temps dans la semaine 

- Réduction du budget alimentaire 
- Adoption d'une alimentation plus saine 
- Diminution du gaspillage 
- Développement d'une communauté autour du batch cooking

### 3.2 Livrables principaux 

#### Conception et maquettage

- Charte graphique
- Maquettes UI/UX (wireframes et haute-fidélité)
- Modélisation base de données (MCD, MLD, MPD)
- Architecture technique et diagrammes UML

#### Développement
- Application frontend React responsive
- API REST Node.js/Express
- Base de données PostgreSQL
- Module d'authentification JWT
- Module de gestion des recettes (CRUD complet)
- Module de recherche et filtrage (tags, difficulté, catégories)
- Module de génération de liste de courses
- Système de notation et commentaires
- Gestion des rôles utilisateurs (admin, modérateur, utilisateur)
- Module d'upload de fichiers (images de recettes)

#### Documentation
- Dossier technique complet
- Guide utilisateur
- Documentation développeur

#### Tests et déploiement
- Application déployée et fonctionnelle
- Documentation de déploiement

## 4. Jalons et phasage initial

### 4.1 Initialisation et cadrage (novembre 2025)

- Charte de projet validée 

- Note de cadrage rédigée 

- Cahier des charges finalisé 

- Configuration environnement de développement 

### 4.2 Conception (décembre 2025 [12/12])

- Modélisation base de données (MCD, MLD, MPD) 

- Architecture technique (diagrammes UML) 

- Charte graphique définie 

- Maquettes UI/UX (wireframes puis maquettes détaillées) 

- Validation des maquettes 

### 4.3 Développement Frontend (janvier 2026 [22/01])

- Mise en place structure React 

- Développement composants UI 

- Intégration des maquettes 

- Navigation et routing 

- **Jalon : Frontend finalisé fin janvier** 

### 4.4 Développement Backend (février-mars 2026 [18/02 - 03/03 - 18/03])

- API REST (authentification, CRUD recettes, gestion utilisateurs) 

- Base de données PostgreSQL 

- Logique métier (génération liste de courses, système de notation) 

- Tests unitaires et d'intégration 

- Connexion Frontend-Backend 

### 4.5 Tests et déploiement (mars 2026)

- Tests fonctionnels complets 

- Corrections bugs 

- Documentation technique et utilisateur 

- Déploiement VM de test puis production 

- **Jalon : Livraison finale avant stage (15 mars)**

     

## 5. Méthodologie et gouvernance du projet

### 5.1. Approche méthodologique

Le projet suivra deux approches méthodologiques distinctes selon les phases :

**Phase 1 à 3 (Initialisation à Frontend) : Méthode en cascade**
- Planification séquentielle avec validation de chaque étape avant passage à la suivante
- Diagramme de Gantt pour la planification globale
- Validation formelle des livrables (maquettes, architecture, frontend) avant progression

**Phase 4 et 5 (Backend et Tests) : Méthode Agile**
- Organisation en sprints de durée [à définir]
- Développement itératif avec livraisons incrémentales
- Rétrospectives régulières pour ajuster la planification
- Flexibilité dans la priorisation des fonctionnalités

### 5.2. Organisation de l'équipe

**Composition** : équipe de 4 développeurs (Vanita, Moeid, Louis, Thomas)

**Rôle de chef de projet** : alternance entre les membres de l'équipe ou à définir ultérieurement

**Répartition du travail** : 
- Décisions importantes prises collectivement
- Répartition des tâches selon les compétences et disponibilités
- Validation croisée du code (code review)

### 5.3. Outils et suivi

**Gestion de projet** :
- GitLab pour le suivi des tickets, jalons et tableau Kanban
- Organisation par labels, milestones et deadlines
- Diagramme de Gantt initial pour la planification globale

**Développement** :
- Git avec GitFlow pour le versionnement
- Commits sémantiques
- Branches de développement, test et production

**Pipeline de déploiement** :
- Environnement de développement : WSL (Windows), Multipass (MacOS) ou Linux local
- Environnement de test : machine virtuelle dédiée
- Environnement de production : hébergement fourni par CCI Campus (selon disponibilité)

**Communication** :
- Réunions d'équipe [fréquence à définir - suggestion : hebdomadaire]
- Points de synchronisation réguliers
- Documentation partagée

### 5.4. Gouvernance et validation

**Instances de pilotage** :
- Sponsors : F. SCHOSSIG, S. AL AMRI
- Validations formelles à chaque jalon majeur
- Présentation des livrables aux formateurs

**Points de contrôle** :
- Fin de chaque phase : validation avant passage à la phase suivante
- Sprints (phase agile) : démonstration des fonctionnalités développées
- Fin de projet : soutenance finale



## 6. Risques identifiés et stratégie d'atténuation

### 6.1. Risques de planning

**Risque** : Contraintes temporelles serrées avec cours en parallèle et recherche de stage
- **Probabilité** : Élevée
- **Impact** : Retard sur livrables, fonctionnalités non terminées
- **Atténuation** :
  - Priorisation stricte des fonctionnalités (MoSCoW)
  - Buffer de temps sur la phase de tests
  - Suivi hebdomadaire de l'avancement

### 6.2. Risques techniques

**Risque** : Maîtrise limitée des technologies (React, Node.js, PostgreSQL, JWT)
- **Probabilité** : Moyenne
- **Impact** : Développement ralenti, qualité du code
- **Atténuation** :
  - Autoformation ciblée avant chaque phase
  - Code reviews systématiques
  - Support des formateurs en cas de blocage

**Risque** : Difficultés d'intégration Frontend-Backend
- **Probabilité** : Moyenne
- **Impact** : Bugs, retards
- **Atténuation** :
  - Définition des contrats d'API dès la conception
  - Tests d'intégration progressifs
  - Développement avec mocks API

### 6.3. Risques organisationnels

**Risque** : Disponibilités variables des membres de l'équipe
- **Probabilité** : Moyenne
- **Impact** : Difficultés de coordination
- **Atténuation** :
  - Créneaux communs définis à l'avance
  - Communication asynchrone efficace (GitLab)
  - Documentation claire pour reprise du travail

**Risque** : Absence de chef de projet clairement défini
- **Probabilité** : Faible
- **Impact** : Décisions ralenties, flou dans les responsabilités
- **Atténuation** :
  - Alternance du rôle par phase/sprint
  - Décisions collégiales pour points importants

### 6.4. Risques de périmètre

**Risque** : Périmètre trop ambitieux par rapport au temps disponible
- **Probabilité** : Moyenne à Élevée
- **Impact** : Projet incomplet
- **Atténuation** :
  - Validation du périmètre avec formateurs
  - Fonctionnalités obligatoires vs. optionnelles clairement distinguées
  - Prêt à sacrifier les fonctionnalités secondaires

### 6.5. Risques techniques de déploiement

**Risque** : Problèmes de déploiement ou environnement
- **Probabilité** : Faible
- **Impact** : Démonstration impossible
- **Atténuation** :
  - Configuration des environnements tôt dans le projet
  - Tests de déploiement réguliers
  - Plan B : démo en local

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*