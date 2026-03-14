---
title: Analyse des écarts - Application Batch Cooking
author: T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
creator: Typora inc.
subject: Documentation
header:
footer: Analyse des écarts - Projet CDA - Page ${pageNo} / ${totalPages}
---

# Analyse des écarts

---

**Date de création :** 13/03/2026 - T. KARCHER, V. KOCHER, M. MORIR, L. HEINRICH
**Date de modification :** 13/03/2026 - T. KARCHER
**Matière :** Gestion de projet

---

## Sommaire

> [TOC]

<div style="page-break-after:always"></div>

## 1. Introduction

Ce document compare l'avancement réel du projet Cookly au planning initial défini dans la note de cadrage. Il identifie les écarts de méthode et de calendrier, et conclut sur la conformité du livrable final aux spécifications du cahier des charges.

---

## 2. Écarts de planning et de méthode

### 2.1 Réajustement méthodologique

La note de cadrage prévoyait une organisation en deux grandes phases successives : une phase cascade couvrant le développement frontend (M1 à M4, jusqu'en mars 2026), suivie d'une phase Agile pour le backend et l'intégration.

En cours de projet, l'équipe a identifié une incompatibilité fondamentale dans cette organisation : la méthode Agile repose sur la livraison de fonctionnalités complètes (frontend + backend ensemble). Séparer les deux couches techniques en phases distinctes rendait impossible la définition d'un « done » réel à chaque sprint — une story frontend sans backend branché ne constitue pas une fonctionnalité livrée.

La phase cascade était quant à elle contrainte par un **rendu frontend imposé au 21 janvier 2026**, ce qui explique son périmètre et sa durée. C'est précisément cette contrainte de rendu qui a conduit à la planification initiale "frontend en cascade, backend en Agile" — une séparation qui s'est révélée incompatible avec la méthode Agile en pratique.

### 2.2 Planning réel

**Phase cascade — GitLab milestones (terminée le 21/01/2026) :**

| Jalon | Libellé | Période réelle | Statut |
|-------|---------|----------------|--------|
| M1 | Conception & Design | 12/12/2025 → 09/01/2026 | ✅ 100% |
| M2 | Setup React & Composants de base | 10/01/2026 → 14/01/2026 | ✅ 100% |
| M3 | Composants avancés & Organismes | 15/01/2026 → 18/01/2026 | ✅ 100% |
| M4 | Pages & Intégration | 19/01/2026 → 21/01/2026 | ✅ 100% |

**Phase Agile/Scrum — Azure DevOps (du 22/12/2025 au 15/03/2026) :**

| Sprint | Période | Particularité |
|--------|---------|---------------|
| Sprint 1 | 22/12/2025 → 14/01/2026 | En parallèle de la cascade — json-server accepté en review |
| Sprint 2 | 14/01/2026 → 28/01/2026 | Début du remplacement json-server → API réelle |
| Sprint 3 | 28/01/2026 → 11/02/2026 | |
| Sprint 4 | 11/02/2026 → 04/03/2026 | |
| Sprint 5 | 04/03/2026 → 15/03/2026 | Livraison finale |

Les premières reviews sprint acceptaient les données mockées via json-server, ce qui permettait à la phase cascade et aux premiers sprints de progresser en parallèle. Le remplacement par l'API réelle s'est effectué progressivement à partir du sprint 2, avec un surcoût de migration dû aux conventions de nommage incohérentes entre json-server et l'API — rendant certains stores obsolètes et nécessitant une réécriture partielle des services frontend.

**Livraison finale : 15/03/2026 — dans les délais. ✅**

---

## 3. Écarts de périmètre

### 3.1 Fonctionnalités livrées (Must-Have)

L'ensemble des fonctionnalités Must-Have définies dans le cahier des charges ont été livrées.

| Fonctionnalité | Statut |
|---|---|
| Authentification JWT (register, login, refresh, vérification email) | ✅ Livré |
| Gestion des recettes — CRUD complet avec upload d'image | ✅ Livré |
| Recherche et filtrage (tags, difficulté, catégories, ingrédients) | ✅ Livré |
| Génération de liste de courses consolidée avec export PDF | ✅ Livré |
| Système de notation et commentaires communautaires | ✅ Livré |
| Gestion des rôles (visiteur, utilisateur, modérateur, administrateur) | ✅ Livré |
| Workflow de modération (signalement, masquage, validation admin) | ✅ Livré |
| Conformité RGPD (export de données, suppression de compte, anonymisation) | ✅ Livré |
| Déploiement Docker (dev + production) | ✅ Livré |
| Tests unitaires backend (282 tests, 13 suites) | ✅ Livré |

### 3.2 Ajustements acceptés (Could-Have)

| Fonctionnalité | Décision | Justification |
|---|---|---|
| Notifications en temps réel (WebSockets) | ❌ Écarté | Remplacé par un système de polling — comportement identique côté utilisateur pour ce niveau d'usage |

---

## 4. Bilan de conformité

Le livrable final est **conforme aux exigences du cahier des charges**. Tous les Must-Have sont couverts et la livraison finale a été respectée.

**Points forts :**
- Identification précoce de l'incompatibilité méthodologique et correction avant qu'elle devienne bloquante
- Interfaces de la phase cascade réutilisées directement dans les user stories Agile
- Architecture backend solide, documentée et testée (API REST, sécurité, 282 tests)
- Livraison incrémentale effective sur 5 sprints

**Axes d'amélioration identifiés :**
- Anticiper dès la note de cadrage l'incompatibilité entre séparation frontend/backend et méthode Agile
- Aligner les conventions de nommage entre mock et API réelle dès le début du projet pour éviter une migration coûteuse

---

*Document réalisé dans le cadre de la formation CDA - CCI Campus 2025*
