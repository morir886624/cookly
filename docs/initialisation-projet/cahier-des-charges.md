---
title: Cahier des charges - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Cahier des charges - Projet CDA - Page ${pageNo} / ${totalPages}
---


# Cahier des charges

---

**Date de création :** 27/11/2025 - V. KOCHER, M. MORIR, L. HEINRICH, T. KARCHER
**Date de modification :** 30/11/2025 - T. KARCHER  
**Projet :** Application web de batch cooking  
**Formation :** CDA Temps plein 2025 - CCI Campus

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

### 1.1 Objet du document

Ce cahier des charges définit les spécifications fonctionnelles et techniques de l'application web de batch cooking développée dans le cadre de la formation Concepteur Développeur d'Applications (CDA) au CCI Campus.

Il traduit les orientations stratégiques de la charte de projet et les éléments opérationnels de la note de cadrage en spécifications détaillées, vérifiables et exploitables pour les phases de conception et de développement.

### 1.2 Documents de référence

Ce document s'appuie sur les documents suivants :

- **[Charte de projet](./charte-projet.md)** (version du 23/11/2025) : cadre stratégique, objectifs et périmètre global
- **[Note de cadrage](./note-cadrage.md)** (version du 23/11/2025) : vision opérationnelle, phasage et gestion des risques
- **Sujet CDA** : contraintes techniques et fonctionnalités obligatoires imposées par la formation

### 1.3 Glossaire

- **Batch cooking** : méthode d'organisation consistant à préparer plusieurs repas à l'avance, généralement le week-end, pour la semaine
- **CRUD** : Create, Read, Update, Delete — opérations de base sur les données
- **JWT** : JSON Web Token — standard de gestion des sessions utilisateur
- **API REST** : interface de programmation respectant les principes d'architecture REST
- **MoSCoW** : méthode de priorisation (Must, Should, Could, Won't have)

<div style="page-break-after:always"></div>

## 2. Objectifs et critères de succès

### 2.1 Objectifs du projet

L'application vise à simplifier la pratique du batch cooking en proposant :

- Un accès à une base de recettes variées et validées par la communauté
- Une génération automatique de listes de courses consolidées
- Une expérience utilisateur fluide et accessible à tous les niveaux de compétence culinaire

### 2.2 Critères de succès mesurables

Le projet sera considéré comme réussi si :

- L'application permet de rechercher, consulter et filtrer des recettes selon plusieurs critères
- La génération de liste de courses fonctionne correctement avec consolidation des ingrédients
- Le système de rôles et permissions est opérationnel (visiteur, utilisateur, modérateur, administrateur)
- L'authentification JWT est fonctionnelle et sécurisée
- L'interface est responsive et accessible (WCAG 2.1 niveau AA)
- La documentation technique et utilisateur est complète
- Le projet est livré avant le 15 mars 2026

<div style="page-break-after:always"></div>

## 3. Spécifications fonctionnelles

### 3.1 Acteurs et rôles

L'application définit une hiérarchie de rôles où chaque niveau hérite des droits du niveau inférieur.

#### 3.1.1 Visiteur (utilisateur non inscrit)

Le visiteur peut :

- Consulter toutes les recettes validées
- Utiliser les filtres de recherche (tags, difficulté, note de qualité, temps de préparation, nombre d'ingrédients)
- Effectuer une recherche textuelle sur les titres et ingrédients
- Voir les notes et commentaires en lecture seule
- Accéder au détail complet des recettes (ingrédients, étapes, conseils)
- Ajouter des recettes à un panier et générer une liste de courses (non sauvegardée)
- Signaler des recettes ou commentaires problématiques

#### 3.1.2 Utilisateur inscrit

En plus des droits du visiteur, l'utilisateur inscrit peut :

- Soumettre de nouvelles recettes (soumises à validation préalable)
- Modifier ses propres recettes (nouvelle version soumise à validation)
- Sauvegarder ses listes de courses
- Gérer ses recettes favorites
- Définir ses préférences personnelles (nombre de personnes par défaut)
- Noter les recettes (qualité et difficulté perçue)
- Commenter les recettes
- Modifier ou supprimer ses propres commentaires
- Demander la suppression de son compte (anonymisation des données)
- Demander l'export de ses données personnelles

#### 3.1.3 Modérateur

En plus des droits de l'utilisateur inscrit, le modérateur peut :

- Signaler des recettes avec motif obligatoire
- Signaler des commentaires avec motif obligatoire
- Masquer temporairement des recettes problématiques (l'auteur est notifié avec le motif)

Le modérateur ne peut pas :

- Modifier le contenu des autres utilisateurs
- Signaler des utilisateurs directement
- Supprimer définitivement du contenu

#### 3.1.4 Administrateur

En plus des droits du modérateur, l'administrateur peut :

- Valider les nouvelles recettes soumises
- Valider les modifications de recettes
- Rétablir une recette masquée (si signalement jugé abusif)
- Supprimer définitivement des recettes (après le délai de 2 semaines sans modification par l'auteur)
- Gérer les utilisateurs (promotion/rétrogradation des modérateurs)
- Bannir temporairement ou définitivement des utilisateurs
- Gérer la base d'ingrédients normalisés
- Créer des recettes officielles
- Attribuer le badge "sponsored" aux recettes de qualité

**Gestion dynamique des permissions (Should have)**

L'architecture prévoit une gestion flexible des permissions permettant :
- Stockage des permissions en base de données (non codées en dur)
- Association configurable entre rôles et permissions
- Évolutivité du système de droits sans modification du code

**Note :** Pour la V1, une implémentation simplifiée avec permissions fixes par rôle est acceptable, en prévoyant l'architecture permettant une future évolution vers un système dynamique.

### 3.2 Gestion des recettes

#### 3.2.1 Structure d'une recette

**Informations obligatoires :**

- Titre
- Temps de préparation (en minutes)
- Temps de cuisson (en minutes, 0 si recette froide)
- Nombre de portions par défaut
- Au moins un tag
- Difficulté déclarée par l'auteur (échelle de 1 à 5)
- Liste des ingrédients avec quantités (unités imposées)
- Étapes de préparation ordonnées

**Informations optionnelles :**

- Description / introduction
- Photo principale (placeholder intelligent basé sur le tag si absente)
- Conseils et astuces
- Photos par étape

**Métadonnées automatiques :**

- Auteur
- Date de création
- Date de dernière modification
- Statut (brouillon, en attente de validation, validée, masquée)
- Difficulté perçue (moyenne des retours utilisateurs, remplace la difficulté déclarée après 20-30 retours)
- Note de qualité (moyenne des votes utilisateurs)
- Badges (officiel, sponsored)

#### 3.2.2 Cycle de vie d'une recette

1. **Création** : l'utilisateur soumet une recette → statut "en attente de validation"
2. **Validation** : un administrateur valide la recette → statut "validée", visible par tous
3. **Modification** : l'auteur modifie sa recette → nouvelle version "en attente de validation"
4. **Signalement** : un modérateur signale un problème avec motif → recette masquée, auteur notifié
5. **Correction** : l'auteur a 2 semaines pour corriger (rappel à 1 semaine)
6. **Décision admin** : validation de la correction, rétablissement (si signalement abusif), ou suppression définitive (si délai dépassé)

#### 3.2.3 Badges

- **Officiel** : recette créée par l'équipe d'administration
- **Sponsored** : badge attribué par l'administrateur à une recette communautaire de qualité (critères à définir)

#### 3.2.4 Brouillons (Should have)

L'utilisateur peut sauvegarder une recette en cours de rédaction comme brouillon, visible uniquement par lui, pour la compléter et la soumettre ultérieurement.

### 3.3 Gestion des ingrédients

#### 3.3.1 Base normalisée

Les ingrédients sont gérés dans une base de données normalisée, administrée uniquement par les administrateurs. Chaque ingrédient comporte :

- Nom normalisé (ex : "Farine", "Lait", "Poulet")
- Catégorie de courses (pour le tri de la liste)
- Unités autorisées selon le type

Approche pragmatique : démarrage avec des ingrédients génériques, ajout de variantes selon les besoins.

#### 3.3.2 Catégories de courses

- Fruits & légumes
- Viandes & poissons
- Produits laitiers & œufs
- Épicerie
- Surgelés
- Boissons
- Condiments & épices
- Divers

#### 3.3.3 Unités de mesure imposées

Les unités sont imposées pour assurer la cohérence et permettre la consolidation :

- **Liquides** : ml, cl, L
- **Solides** : g, kg
- **Comptables** : pièce, tranche, gousse, cuillère à soupe, cuillère à café

Les mesures approximatives (type "tasses") ne sont pas autorisées.

### 3.4 Liste de courses

#### 3.4.1 Fonctionnement du panier

1. L'utilisateur navigue et ajoute des recettes à son "panier"
2. Dans le panier, il peut ajuster le nombre de portions pour chaque recette
3. Il valide le panier pour générer la liste de courses

#### 3.4.2 Génération et consolidation

La liste de courses est générée automatiquement avec :

- Consolidation des ingrédients identiques (ex : 200g farine + 150g farine = 350g farine)
- Recalcul des quantités selon le nombre de portions choisi
- Tri par catégorie d'ingrédient

#### 3.4.3 Fonctionnalités de la liste

- Checkboxes pour cocher les ingrédients au fur et à mesure
- Sauvegarde de la liste (utilisateurs inscrits uniquement)

**Should have / Could have :**

- Export PDF
- Envoi par email

### 3.5 Recherche et filtres

#### 3.5.1 Recherche textuelle

La recherche s'effectue sur :

- Titre de la recette
- Ingrédients

#### 3.5.2 Filtres disponibles

- Tags (plusieurs cumulables)
- Difficulté (1 à 5)
- Note de qualité (1 à 5)
- Temps de préparation (ex : moins de 30 min, moins d'1h)
- Nombre d'ingrédients (pour les recettes simples)
- Recettes officielles uniquement
- Recettes sponsored uniquement

#### 3.5.3 Logique de combinaison

Les filtres sont cumulables avec une logique ET (ex : tag "végétarien" ET difficulté ≤ 3 ET temps < 45 min).

### 3.6 Commentaires et notation

#### 3.6.1 Structure d'un avis

Un seul avis par utilisateur par recette, composé d'éléments indépendants :

- Note de qualité (1 à 5) — optionnelle
- Note de difficulté perçue (1 à 5) — optionnelle
- Commentaire textuel — optionnel

#### 3.6.2 Gestion des avis

- Modification possible (avec mention "modifié le...")
- Suppression par l'auteur du commentaire
- Signalement possible par les modérateurs

#### 3.6.3 Affichage de la difficulté

- Affichage de la difficulté déclarée par l'auteur
- Indication si la valeur est basée sur les retours utilisateurs ("basé sur X avis")
- Après 20-30 retours, la moyenne utilisateurs remplace la valeur de l'auteur

### 3.7 Notifications

Les notifications sont envoyées par email uniquement.

#### 3.7.1 Notifications pour l'auteur d'une recette

- Recette validée (publication effective)
- Recette masquée (avec motif du modérateur)
- Rappel à 1 semaine si recette masquée en attente de modification
- Nouveau commentaire sur sa recette

#### 3.7.2 Notifications pour modérateur et administrateur

- Nouvelle recette en attente de validation
- Nouveau signalement à traiter

### 3.8 Modération et signalement

#### 3.8.1 Signalement par les utilisateurs

Tout utilisateur (y compris visiteur) peut signaler :

- Une recette
- Un commentaire

Le signaleur n'est pas notifié du résultat de son signalement.

#### 3.8.2 Traitement par les modérateurs

Le modérateur peut :

- Masquer temporairement une recette avec motif obligatoire
- Signaler un commentaire avec motif obligatoire

L'auteur est systématiquement notifié en cas de masquage.

#### 3.8.3 Décision de l'administrateur

L'administrateur peut :

- Valider la correction de l'auteur → recette rétablie
- Rétablir une recette si signalement abusif
- Supprimer définitivement si délai de 2 semaines dépassé sans correction

#### 3.8.4 Modération automatique (Could have)

Filtre regex basique avec dictionnaire de mots problématiques évolutif. Fonctionnalité non prioritaire pour une V1.

<div style="page-break-after:always"></div>

## 4. Spécifications techniques

### 4.1 Architecture et stack imposée

Les technologies suivantes sont imposées par le sujet CDA :

- **Frontend** : React.js (application SPA, composants réutilisables)
- **Backend** : Node.js / Express
- **Base de données** : PostgreSQL
- **Communication** : API REST conforme aux standards
- **Authentification** : JWT (JSON Web Tokens)
- **Versionnement** : Git avec GitFlow et commits sémantiques
- **Gestion de projet** : GitLab (tickets, jalons, Kanban)

### 4.2 Authentification et sécurité

#### 4.2.1 Gestion des tokens JWT

- Token d'accès : durée de validité de 15 minutes à 1 heure
- Refresh token : durée de validité de 7 jours
- Renouvellement automatique tant que l'utilisateur est actif
- Protection des routes API selon les rôles

#### 4.2.2 Politique de mot de passe

Les mots de passe doivent respecter les critères suivants :

- Minimum 12 caractères
- Au moins une lettre majuscule
- Au moins une lettre minuscule
- Au moins un chiffre
- Au moins un caractère spécial

#### 4.2.3 Réinitialisation de mot de passe

1. L'utilisateur demande une réinitialisation
2. Email envoyé avec un lien contenant un token temporaire (validité ~1 heure)
3. L'utilisateur définit un nouveau mot de passe via le lien

### 4.3 Gestion des fichiers

#### 4.3.1 Upload d'images

- Formats acceptés : JPG, PNG, WebP
- Taille maximale : 5 Mo par image
- Contrôle du format et de la taille côté serveur

#### 4.3.2 Redimensionnement automatique (Should have)

- Miniature pour les listes : ~300px de large
- Affichage standard pour les pages recettes : ~800-1200px de large
- Utilisation d'une librairie côté serveur (ex : Sharp pour Node.js)

#### 4.3.3 Placeholder intelligent (Could Have)

Si aucune photo n'est fournie, affichage d'un placeholder basé sur le tag principal de la recette.

### 4.4 Contraintes RGPD

#### 4.4.1 Données collectées

- Adresse email (pour l'authentification et les notifications)
- Pseudonyme
- Préférences utilisateur
- Contenu créé (recettes, commentaires, notes)

### 4.5 Validation des formulaires et gestion des erreurs

#### 4.5.1 Validation côté client (React)

- Validation en temps réel des champs obligatoires
- Contrôle du format des données (email, téléphone, etc.)
- Messages d'erreur contextuels et explicites
- Désactivation du bouton de soumission tant que le formulaire est invalide

#### 4.5.2 Validation côté serveur (Express)

- Validation systématique de tous les champs côté API
- Retour d'erreurs structurées (code HTTP + message explicite)
- Protection contre les injections et données malveillantes
- Validation des types, longueurs et formats

#### 4.5.3 Gestion cohérente des erreurs

- Format unifié des réponses d'erreur de l'API
- Affichage des erreurs utilisateur de manière claire dans React
- Logging des erreurs côté serveur pour débogage
- Messages d'erreur en français, compréhensibles par l'utilisateur final

#### 4.4.2 Droits des utilisateurs

- **Suppression de compte** : l'utilisateur peut demander la suppression de son compte
- **Anonymisation** : les recettes et commentaires sont conservés avec mention "Utilisateur supprimé"
- **Export des données** : l'utilisateur peut demander l'export de ses données personnelles

<div style="page-break-after:always"></div>

## 5. Exigences non fonctionnelles

### 5.1 Accessibilité

L'application doit respecter les normes WCAG 2.1 niveau AA :

- Contraste des couleurs suffisant
- Navigation au clavier possible
- Textes alternatifs pour les images
- Formulaires accessibles (labels, messages d'erreur explicites)

### 5.2 Compatibilité navigateurs

L'application doit fonctionner sur les navigateurs majeurs dans leurs versions récentes :

- Google Chrome
- Mozilla Firefox
- Apple Safari
- Microsoft Edge

### 5.3 Responsive design

L'application est conçue en mobile-first :

- Interface adaptée aux smartphones
- Interface adaptée aux tablettes
- Interface adaptée aux écrans desktop

### 5.4 Performance

Objectifs standards de performance web :

- Temps de chargement initial raisonnable
- Réactivité de l'interface lors des interactions
- Optimisation des images pour le web

<div style="page-break-after:always"></div>

## 6. Priorisation des fonctionnalités (MoSCoW)

### 6.1 Must have (indispensable)

- Authentification complète (inscription, connexion, déconnexion, réinitialisation mot de passe)
- Gestion des rôles (visiteur, utilisateur, modérateur, administrateur)
- CRUD complet des recettes
- Système de validation des recettes
- Base d'ingrédients normalisée
- Génération de liste de courses avec consolidation
- Recherche et filtres multicritères
- Système de notation (qualité et difficulté)
- Commentaires sur les recettes
- Notifications par email (validation, masquage, rappel)
- Interface responsive
- Upload d'images pour les recettes

### 6.2 Should have (important)

- Sauvegarde des brouillons de recettes
- Redimensionnement automatique des images
- Export PDF de la liste de courses
- Envoi de la liste de courses par email
- Placeholder intelligent pour les recettes sans photo

### 6.3 Could have (souhaitable)

- Modération automatique par regex (dictionnaire de mots problématiques)
- Badge "sponsored" avec critères automatiques
- Préférences alimentaires avancées (régimes, allergies)

### 6.4 Won't have (hors périmètre de cette version)

- Ajout manuel d'articles dans la liste de courses
- Application mobile native
- Commandes en ligne
- Suivi nutritionnel détaillé
- Fil de discussion dans les commentaires
- Filtre par auteur

<div style="page-break-after:always"></div>

## 7. Livrables et critères d'acceptation

### 7.1 Livrables attendus

#### Documentation

- Charte de projet validée
- Note de cadrage validée
- Cahier des charges validé
- Dossier de conception (MCD, MLD, MPD, diagrammes UML)
- Charte graphique
- Maquettes UI/UX
- Documentation technique (architecture, API)
- Guide utilisateur
- Documentation de déploiement

#### Application

- Application frontend React déployée
- API REST Node.js/Express déployée
- Base de données PostgreSQL opérationnelle

#### Code source

- Repository Git avec historique propre
- Respect de GitFlow
- Commits sémantiques

### 7.2 Critères d'acceptation

Chaque fonctionnalité sera validée selon les critères suivants :

#### Authentification

- Un utilisateur peut s'inscrire avec un email et un mot de passe respectant la politique
- Un utilisateur peut se connecter et reçoit un token JWT valide
- Un utilisateur peut se déconnecter
- Un utilisateur peut réinitialiser son mot de passe via email

#### Recettes

- Un utilisateur inscrit peut créer une recette avec tous les champs obligatoires
- Une recette soumise n'est visible qu'après validation par un admin
- Un utilisateur peut modifier sa propre recette (soumise à re-validation)
- La recherche retourne les recettes correspondant aux critères
- Les filtres peuvent être combinés

#### Liste de courses

- L'ajout au panier fonctionne depuis la page recette
- Le nombre de portions est ajustable par recette dans le panier
- La génération consolide correctement les ingrédients identiques
- La liste est triée par catégorie de courses
- Les checkboxes sont fonctionnels

#### Modération

- Un modérateur peut masquer une recette avec motif
- L'auteur est notifié par email lors du masquage
- Un admin peut valider, rétablir ou supprimer une recette masquée

### 7.3 Échéances

- **Fin janvier 2026** : frontend finalisé
- **20 mars 2026** : livraison finale avant stage
- **30 juin 2026** : examens

<div style="page-break-after:always"></div>

## 8. Annexes

### 8.1 Maquettes

*À compléter lors de la phase de conception*

### 8.2 Diagrammes UML

*À compléter lors de la phase de conception :*

- Diagramme de cas d'utilisation
- Diagramme de contexte statique
- Diagrammes de séquence

### 8.3 Modélisation de données

*À compléter lors de la phase de conception :*

- MCD (Modèle Conceptuel de Données)
- MLD (Modèle Logique de Données)
- MPD (Modèle Physique de Données)

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*
