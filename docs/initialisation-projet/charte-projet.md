---
title: Charte de projet - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Charte de projet - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Charte de projet

---

**Date de création :** 07/11/2025 - T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
**Date de modification :** 23/11/2025 - T. KARCHER  
**Projet :** Application web de batch cooking  
**Formation :** CDA Temps plein 2025 - CCI Campus

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document constitue la charte de projet pour le développement d'une application web d'aide au batch cooking, réalisée dans le cadre de la formation Concepteur Développeur d'Applications (CDA) au CCI Campus. 

Cette charte définit le cadre stratégique, les objectifs, le périmètre et les modalités de pilotage du projet. Elle formalise l'engagement des parties prenantes et constitue le document de référence pour le lancement et le suivi du projet.

## 2. Contexte

### 2.1. Origine du besoin

Dans le cadre de la formation CDA au CCI Campus, le rythme soutenu laisse peu de temps pour organiser une alimentation équilibrée au quotidien. Face à ces contraintes de temps et de budget, le **batch cooking** – qui consiste à préparer plusieurs repas à l'avance le week-end – apparaît comme une solution intéressante pour économiser du temps et de l'argent tout en mangeant sainement.

### 2.2. Problématique

Si le principe du batch cooking est séduisant, sa mise en pratique reste compliquée :

- difficulté à **choisir des recettes** compatibles et variées
- **consolidation des courses** fastidieuse pour éviter les achats inutiles
- **organisation de la séance de cuisine** peu optimisée

Ces obstacles freinent l'adoption régulière de cette pratique pourtant avantageuse.

### 2.3. Solution envisagée

Développement d'une **application web d'aide au batch cooking**.

## 3. Enjeux stratégiques

Le projet d'application de batch cooking s'inscrit dans plusieurs enjeux stratégiques, à la fois pédagogiques, sociaux, techniques et environnementaux :

**• Enjeux pédagogiques**

Permettre aux étudiants de mettre en pratique leurs compétences en développement web, gestion de projet, UX/UI et base de données. Favoriser le travail collaboratif, la gestion des rôles et la documentation technique.

**• Enjeux sociaux**

Encourager l'autonomie alimentaire chez les jeunes actifs et étudiants. Créer une communauté d'entraide autour de la cuisine saine et organisée.

**• Enjeux techniques**

Concevoir une application scalable, sécurisée et maintenable. Intégrer des fonctionnalités modernes (API REST, base de données centralisée, gestion des rôles).

**• Enjeux environnementaux**

Réduire le gaspillage alimentaire par une meilleure planification. Promouvoir des habitudes de consommation responsables et durables.

## 4. Objectifs

Développer une application web de batch cooking destinée aux personnes ayant un emploi du temps chargé, afin de les aider à planifier efficacement leurs repas hebdomadaires, optimiser leur temps et leur budget, et adopter une alimentation saine et structurée.

**Objectifs spécifiques :**

- **Accessibilité universelle** : Rendre le batch cooking accessible à tous, quel que soit le niveau de compétence, le budget ou le mode de vie.

- **Dynamique communautaire** : Encourager l'interaction via un système de notation, de commentaires et de suggestions pour améliorer les recettes.

- **Alimentation durable** : Réduire le gaspillage alimentaire grâce à une planification intelligente et à une meilleure gestion des quantités.

- **Expérience utilisateur fluide** : Offrir une interface intuitive et accessible, adaptée aussi bien aux débutants qu'aux utilisateurs expérimentés.

- **Gestion des comptes utilisateurs** : Intégrer différents rôles (utilisateur, modérateur, administrateur) pour garantir la qualité, la modération et la sécurité des contenus.

## 5. Périmètre global

Le projet vise à concevoir une application permettant de faire du batch cooking. L'application proposera une multitude de recettes qui sera enrichie par les utilisateurs.

**Le projet couvre les activités suivantes :**

- **Conception de l'interface utilisateur (UI/UX)**

- **Fonctionnalités principales** :
  - Gestion des comptes (administrateur, modérateur, utilisateurs)
  - Création, publication et recherche de recettes
  - Système de notation des recettes
  - Assistance au choix des recettes à l'aide de tags, niveaux de difficulté et filtres personnalisés
  - Génération automatique d'une liste de courses optimisée selon les recettes sélectionnées et le nombre de portions, triée par catégories pour faciliter les achats

- **Fonctionnalités secondaires (si temps disponible)** :
  - Organisation de sessions de cuisine en fournissant des plans de préparation optionnels et des conseils pratiques pour optimiser le temps en cuisine

**Le projet ne couvre pas les activités suivantes :**

- Commandes en ligne
- Suivi nutritionnel détaillé
- Développement d'une application mobile native complète

## 6. Parties prenantes

### 6.1. Parties prenantes du projet

- **Sponsors** : F. SCHOSSIG, S. AL AMRI (formateurs CCI Campus)
- **Chef de projet** : Non identifié à ce stade, ou alternance entre les membres de l'équipe (Vanita, Moeid, Louis, Thomas)
- **Équipe de développement** : Vanita, Moeid, Louis, Thomas

### 6.2. Utilisateurs clés de l'application

L'application définit une hiérarchie de rôles où chaque niveau hérite des droits du niveau inférieur :

- **Utilisateur non enregistré** (niveau de base) :
  - consultation des recettes

- **Utilisateur enregistré** (+ droits précédents) :
  - soumission de nouvelles recettes
  - enregistrement de préférences personnelles
  - génération de listes de courses
  - notation des recettes et avis sur la difficulté

- **Modérateur** (+ droits précédents) :
  - signalement de contenu non conforme
  - masquage temporaire de recettes en attente de validation par l'administrateur

- **Administrateur** (+ droits précédents) :
  - gestion complète de l'application et du contenu
  - validation ou suppression définitive de recettes
  - gestion des utilisateurs et attribution des rôles

**Principe d'héritage des droits** : chaque rôle cumule les permissions du rôle inférieur, selon une logique hiérarchique ascendante.

## 7. Contraintes majeures

**Contraintes techniques :**

- API REST conforme aux standards
- Technologies imposées : React, Node.js/Express, PostgreSQL, JWT
- GitFlow et commits sémantiques
- Déploiement : VM de test, production selon disponibilité

**Contraintes temporelles :**

- Fin janvier 2026 : front-end finalisé
- Vendredi 20 mars 2026 : dernier jour avant stage
- Mardi 30 juin 2026 : début examens

## 8. Ressources initiales

Postes de travail personnels, environnement de travail sur VM, technologies principalement JavaScript avec React.js et Node.js/Express.

## 9. Livrables attendus

- Application déployée et fonctionnelle
- Documentation technique complète
- Documentation utilisateur
- Code source versionné avec GitFlow

## 10. Critères de réussite

- L'application permet de créer, rechercher et partager des recettes
- La génération automatique de la liste de courses fonctionne correctement
- L'interface est intuitive et utilisable par des profils variés (étudiants, jeunes actifs, débutants)
- Les rôles utilisateurs (admin, modérateur, utilisateur) sont bien définis et opérationnels
- Une documentation claire est disponible pour les utilisateurs et les développeurs
- Le projet est livré dans les délais impartis (avant le 15 mars pour le stage, et le 30 juin pour les examens)
- Les formateurs valident le projet comme conforme aux attentes pédagogiques
- Code versionné avec GitFlow, API REST fonctionnelle, base PostgreSQL opérationnelle
- Toutes les fonctionnalités obligatoires du cahier des charges sont implémentées (authentification JWT, CRUD complet, filtres multicritères, upload fichiers, gestion des rôles)

## 11. Risques préliminaires

- **Contraintes temporelles** : timing serré avec les cours et recherches de stage
- **Compétences techniques** : maîtrise approximative des technologies en début de projet
- **Définition du périmètre** : difficulté à définir les objectifs et leur potentiel à être effectivement réalisés dans les délais

## 12. Validation officielle

Cette charte de projet sera validée par :

- **Sponsors** : F. SCHOSSIG et S. AL AMRI (formateurs CCI Campus)
- **Date de validation** : [à compléter]
- **Modalités** : présentation de la charte à l'équipe pédagogique et validation formelle avant le lancement de la phase de conception

**Signatures :**

- Sponsors : ___________________
- Équipe projet : ___________________

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*