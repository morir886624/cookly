---
title: CDA Temps plein 2025 - Projet React / Node.js - Express
author: F. SCHOSSIG - S. AL AMRI
creator: Typora inc.
subject: Projet
header:
footer: ${title} - ${author} - Page ${pageNo} / ${totalPages}
---
<img src="./Medias/logoCCI.png" style="zoom: 67%; float: right;" />
**CCI Campus - CDA Temps plein 2025**

<div style:"clear:both;"></div>

# Projet React / Node.js - Express











------

**Date de création** : 26/10/2024 - F. SCHOSSIG / S. AL AMRI
**Date de modification** : 06/11/2025 - F. SCHOSSIG

**Sommaire :**

> [TOC]
>
>




<div style="page-break-after:always"></div>

## 1. Objectifs

Le projet effectué durant la formation CDA doit permettre aux étudiants de concevoir et développer une application web complète dans le cadre d'une réalisation en mode projet. Le projet proposé mobilise des compétences issues de tous les cours. La logique d'organisation s'appuie sur un travail d'équipe en favorisant l'autonomie.

La formation CDA n'étant cependant pas limitée au codage, le projet mettra aussi en œuvre diverses bonnes pratiques en gestion de projet, en conception d'application et relatives aux normes de codage.

**Le projet CDA va permettre :**

- **de pratiquer la gestion de projet** avec planification au départ avec un diagrammede GANTT, puis suivi dans GitLab et analyse des écarts,
- **de maîtriser le suivi de version Git** avec utilisation des branches dans la logique du framework GitFlow,
- **d'approfondir l'analyse et la conception** de bases de données et UML,
- **de développer une application web complète** avec la bibliothèque JavaScript **React** et le framework **Express** fonctionnant sur l'environnement JavaScript **NodeJS**.

L'application à réaliser, une mise en œuvre des concepts vus en cours, sera composée de deux parties distinctes :

- **Frontend :** développé avec la bibliothèque JavaScript **React**, organisé en composants réutilisables, avec une interface utilisateur interactive et responsive, proposant des mises à jour en temps réel sans rechargement de la page,
- **Backend :**  construit avec le framework **Express** fonctionnant sur l'environnement JavaScript **NodeJS**, organisant la communication entre frontend et backend en facilitant l'échange de données au travers d'une **API REST**, intégrant une base de données.

**Le mode de gestion de projet attendu est :**

- **en cascade pour l'étude et la réalisation frontend,**
- **en agile pour la réalisation backend et la finalisation du projet.**

Le document complémentaire fourni **Fondamentaux des projets** apporte un complément à ce sujet en matière de normes de travail, de codage et de documentation…



<div style="page-break-after:always"></div>

## 2. Compétences professionnelles




### 2.1. Connaissances mises en œuvre durant l'atelier :

- gestion de projet et organisation du développement,
- suivi de version Git, commits sémantiques, avec utilisation des branches dans la logique du framework GitFlow,
- configuration d'une bases de données et analyse et conception UML,
- gestion de données en SQL avec PostgreSQL,
- codage en HTML, CSS, avec la bibliothèque JavaScript **React** et le framework **Express** fonctionnant sur l'environnement JavaScript **NodeJS**.



**Apports théoriques transversaux au projet issus des matières :**
- HTML, CSS et responsive web design
- B1 - Maquettage, ergonomie, UI-UX web et mobile
- B1 - Analyse et modélisation UML
- B1 - Architecture multi-couches
- B2 - SQL avancé - PostgreSQL
- B2 -  SQL, protection des données
- B2 - Webservices et APIs - REST et JSON
- B3 - React et React Native
- B3 - NodeJS
- B3 -  Méthodologie de tests (unitaires, fonctionnels, intégration)
- B3 -  Cybersécurité d’une application et de son développement
- B4 - Serveurs et réseau, environnement Unix, Docker
- B4 - DevOps
- B5 - Méthodologie de gestion de projet agile
- B5 - Suivi de version Git
- B5 - Rédaction documentation technique


<div style="page-break-after:always"></div>

### 2.2. Compétences du référentiel mises en œuvre durant l'atelier :

Les différentes compétences professionnelles mobilisées durant ce projet sont :
- [x] installer et configurer son environnement de travail en fonction du projet,
- [x] développer des interfaces utilisateur,
- [x] développer des composants métier,
- [x] contribuer à la gestion d'un projet informatique,
- [x] concevoir et développer une application sécurisée organisée en couches,
- [x] analyser les besoins et maquetter une application,
- [x] définir l'architecture logicielle d'une application
- [x] concevoir et mettre en place une base de données relationnelle,
- [x] développer des composants d'accès aux données SQL et NoSQL,
- [x] préparer le déploiement d'une application sécurisée,
- [x] préparer et exécuter les plans de tests d'une application,
- [x] préparer et documenter le déploiement d'une application,
- [x] contribuer à la mise en production dans une démarche DevOps



<div style="page-break-after:always"></div>

## 3. Contexte

Le sujet de l'application est libre : plateforme de gestion, application de réseau social, marketplace, ou tout autre concept. L'important est de respecter les technologies imposées et les fonctionnalités obligatoires.




### 3.1. Technologies imposées

L'utilisation des technologies suivantes est obligatoire :

- **Frontend :** bibliothèque JavaScript **ReactJS**,
- **Backend :** framework **Express** fonctionnant sur l'environnement JavaScript **NodeJS**,
- **API REST :** API conforme aux standards REST pour la communication entre le frontend et le backend,
- **Base de données :** SGBD **PostgreSQL**, avec selon le besoin utilisation de champs de type **BSON**,

- **Gestion des sessions avec JWT :** sessions utilisateurs sécurisées avec authentification avec des **JSON Web Tokens**,
- **Suivi de version du code :** code source géré et partagé dans l'équipe par des branches **git**, avec **commits sémantiques**, en respectant l'organisation selon le framework **GitFlow** (mais sans installer celui-ci),
- **Gestion de projet et travail collaboratif :** gérée par tickets et jalons et tableau Kanban dans **GitLab**

- **Pipeline de déploiement : **
    - **Environnement de développement** : WSL sur Windows ou Multipass sur MacOS ou Linux,
    - **Environnement de test** : une machine virtuelle,
    - **Environnement de production** : selon disponibilité d'un hébergement fourni par CCI-Campus.


<div style="page-break-after:always"></div>

### 3.2. Fonctionnalités obligatoires

Toutes les fonctionnalités suivantes devront obligatoirement être présentes dans l'application dévelopée :

- **Authentification complète avec JWT**
    - système d’authentification sécurisé reposant sur des tokens JWT de protection des routes de l’API,
    - inscription, connexion, déconnexion et réinitialisation du mot de passe via un e-mail sécurisé,
    - gestion complète de sessions utilisateur et renouvellement des tokens.

- **Gestion des données (CRUD)**
    - système de gestion des données permettant l’ajout, la consultation, la modification et la suppression d’éléments dans la base de données,
    - persistance des données côté serveur et cohérence entre les opérations de l’API et l’interface utilisateur.

- **Affichage dynamique des données (React + API REST)**
    - récupération des données via l’API REST et affichage dynamique dans l’interface React,
    - actualisation en temps réel des vues lors des opérations de création, modification ou suppression.

- **Filtres et recherche multicritères**
    - ensemble de filtres et critères de recherche permettant tri et sélection des données affichées,
    - recherche possible par date, nom, catégorie ou tout autre paramètre pertinent,
    - interface claire et réactive pour la manipulation des filtres.

- **Validation des formulaires et gestion des erreurs**
    - validation systématique des champs obligatoires dans tous les formulaires,
    - affichage de messages d’erreur explicites en cas de données invalides ou manquantes,
    - gestion cohérente des retours d’erreurs entre le front-end et l’API.

- **Téléversement et gestion des fichiers**
    - fonction de téléversement de fichiers comme par exemple une photo de profil,
    - contrôles stricts sur le format, la taille et le contenu des fichiers transmis,
    - stockage et gestion sécurisée des fichiers côté serveur.

- **Système de rôles et permissions (JWT)**
    - définition de rôles distincts pour les comptes, comme par exemple utilisateur, administrateur…,
    - attribution de permissions différenciées selon le rôle,
    - gestion dynamique de l'association entre permissions et rôles, afin d’éviter de les figer dans le code,
    - vérification des droits d’accès pour chaque route ou action protégée via JWT.


<div style="page-break-after:always"></div>

## 4. Détail des phases du projet et rendus




### 4.1. Phase 1 : figer le contexte et le cadre du projet

L'organisation de ce projet impose un champ assez large de connaissances et de compétences techniques et relationnelles à maîtriser. Afin d'en faciliter l'acquisition, le lancement du projet est prévu dans le mode de gestion en cascade. Ainsi le cadre du projet et les fonctionnalités à développer seront bien définies en amon. Cette approche permettra aussi de se conformer aux exigences du référentiel (et des évaluateurs de fin) en ce qui concerne la rigueur de la démarche de conception Merise, avec maîtrise des différents diagrammes : Modèle Conceptuel des Données (MCD), Modèle Logique des données (MLD) et autres diagrammes UML.

Le lancement d'un projet débute normalement par la rédaction de trois documents :

- **la charte de projet :** objectifs, contexte, moyens, calendrier prévisionnel, acteurs,
- **la note de cadrage :** périmètre, livrables attendus, risques, gouvernance, hypothèses, contraintes,
- **le cahier des charges :** besoins fonctionnels et techniques, critères de qualité, modalités de validation.



**Rendu 1 :** charte de projet, note de cadrage et cahier des charges

Ces trois documents sont à élaborer en markdown à partir du modèle fourni, sous suivi de version Git, donc avec des commits réguliers, directement dans le dossier du projet dédié aux documentations.

​	==➛ **échéance :** le 30/11.==

Arrivé à l'échéance, chacun des trois documents markdown sera individuellement exporté vers un document en PDF paginé. Chacun de ces documents PDF sera ensuite respectivement déposé dans celui lui correspondant des trois devoirs Teams prévu à cet effet.

**Remarque :** le format markdown est privilégié dans les projets car s'habituer à son utilisation constitue une bonne pratique.


<div style="page-break-after:always"></div>

### 4.2. Phase 2 : planifier le projet

Construire dans un premier temps le diagramme de GANTT du projet avec notamment :
- les étapes,
- les tâches d'autoformation,
- la préparation des rendus,
- les grandes phases de développement…



**Rendu 2 :** planification GitLab
Dans GitLab, transcrire les tâches (tickets) et étapes (milestones) définies dans le diagramme de GANTT du projet.
Une fois cette planification effectuée dans GitLab, préparer un document markdown, sous suivi de version Git, dans le dossier du projet dédié aux documentations. Ce document rassemblera le diagramme de GANTT mis en forme de façon lisible, les compléments d'informations sur la planification, et une copie d'écran de la liste des étapes renseignées dans GitLab.

​	==➛ **échéance :** mardi 09/12, en fin de journée.==

Arrivé à l'échéance, le document markdown sera exporté vers un document unique en PDF paginé puis déposé dans le devoir Teams prévu à cet effet.

<div style="page-break-after:always"></div>

### 4.3. Phase 3 : préparer l'environnement de travail

Le projet s'inscrit dans une démarche DevOps. Le travail pour cette phase prévoit de préparer :
- l'environnement nécessaire à ce pipeline de déploiement :
     - un environnement de développement, devant servir au codage :
         - pour les postes Linux/MacOS, configuration en local, ou Multipass,
         - pour les postes Windows, installation avec WSL,
         - penser à définir les outils utilisés :
             - un éditeur de fichiers : Visual Studio Code
             - un terminal SSH : terminal, Putty, iTerm2, Visual Studio Code…
             - un client SFTP : Cyberduck, FileZilla, Visual Studio Code…
            - l'installation de Doxygen ou de JSDoc,
            - la configuration de la machine virtuelle avec NodeJS, PostgreSQL et Docker…
     - un environnement de tests,
     - un environnement de production.
- la configuration d'un projet git partagé entre les membres de l'équipe et fonctionnant en utilisant le principe du workflow Gitflow,

**Attention :** bien organiser (en pensant sécurité) les répertoires du projet en séparant la documentation et le répertoire de code qui sera mis en ligne. Un exemple d'arborescence est fourni à la fin de ce document.



**Rendu 3 :** documentation de configuration de l'environnement de travail
Rédiger un document en markdown présentant la configuration de l'environnement de travail, avec :

- la liste des logiciels avec numéro de version (ne pas oublier NodeJS, PostgreSQL),
- la procédure d'installation (avec la ou les commandes à lancer),
- la procédure de déploiement vers l'environnement de tests (avec la ou les commandes à lancer),
- les éléments spécifiques de configuration,
- l'architecture des répertoires du projet (en précisant les points de sécurité pris en compte),
- les conventions de nommage pour les commits.

Ce document devrait permettre à un autre développeur de reconstituer cet environnement de façon autonome.

Ce document est à élaborer sous suivi de version Git, donc avec des commits réguliers, directement dans le dossier du projet dédié aux documentations.

​	==➛ **échéance :** dimanche 09/01.==

Arrivé à l'échéance, le document markdown sera exporté vers un document unique en PDF paginé puis déposé dans le devoir Teams prévu à cet effet.


<div style="page-break-after:always"></div>

### 4.4. Phase 4 : concevoir l'application

Cette phase doit permettre de préparer le développement de la manière la plus efficace possible.



**Rendu 4 :** dossier d'analyse
Rédiger un document en markdown présentant la conception de l'application, avec :
- la modélisation fonctionnelle :
    - le diagramme de contexte statique,
    - le diagramme de cas d'utilisation,
    - le ou les diagrammes de séquence ou d'activité nécessaires,
- la modélisation statique :
    - le dictionnaire des données,
    - le modèle conceptuel des données (MCD) ou modèle entité-associations,
    - le modèle logique des données (MLD) ou modèle relationnel,
    - le diagramme de classes,
    - la spécification de l'API REST avec la définition des routes et les méthodes http,
- les maquettes
    - les maquettes fonctionnelles de l'application,
    - la logique de navigation dans l'application.

**Remarque :** les maquettes seront limitées au nécessaire fonctionnel, le travail graphique n'étant pas le but du projet.

Comme les précédents, ce document est à élaborer sous suivi de version, dans le dossier dédié aux documentation.

​	==➛ **échéance :** le vendredi 09/01, en fin de journée.==

Arrivé à l'échéance, le document markdown sera exporté vers un document unique en PDF paginé puis déposé dans le devoir Teams prévu à cet effet.


<div style="page-break-after:always"></div>

### 4.5. Phase 5 : réaliser le frontend avec React

Le travail à réaliser prévoit de :
- réaliser le script de création de la base,
- constituer un jeu de données de test,
- réaliser le frontend de l'application en utilisant React,
- le tout en suivi de version de code avec git, dans le respect du framework GitFlow (branche main, develop, une branche par fonctionnalité ajoutée).



**Rendu 5 :** frontend React statique finalisé
La validation du rendu implique que :
- l'accès au projet git est ouvert aux formateurs,
- le fichier README.md du projet fournit tous les détails permettant de lancer l'application,
- le script de création de la base est situé dans le répertoire migrations,
- le script permettant de charger le jeu de données de test est situé dans le répertoire seeders,
- le frontend de l'application fonctionne avec les données simulées.

​	==➛ **échéance :** mercredi 21/01, en fin de journée==

<mark style="background-color:#F5B7B1;">La **version de référence** pour l'évaluation sera exclusivement celle présente sur la **branche main**.</mark>




### 4.6. Phase 6 : finaliser l'application

Le travail à réaliser prévoit de :
- réaliser le backend de l'application en utilisant NodeJS,
- finaliser l'application,
- le tout en suivi de version de code avec git, dans le respect du framework GitFlow (branche main, develop, une branche par fonctionnalité ajoutée).



**Rendu 6 :** code final de l'application et mise en ligne

​	==➛ **échéance :** dimanche 15/03==

<mark style="background-color:#F5B7B1;">La **version de référence** pour l'évaluation sera exclusivement celle présente sur la **branche main**.</mark>

**Important :** ne plus toucher au code après ce rendu, même si l'application ne fonctionne pas. Les présentations sont à préparer sérieusement.


<div style="page-break-after:always"></div>

### 4.7. Phase 7 : analyse des écarts et causes, et préparation de la présentation finale

L'analyse des écarts permet de comparer l’existant à la cible pour identifier ce qui manque, ce qui diffère et ce qui doit évoluer. Cette étape décrit les manques et les divergences. Une fois les écarts mis en évidence, il est intéressant de chercher à comprendre pourquoi ils existent et comment les résoudre : causes techniques, causes organisationnelles, causes stratégiques.



**Rendu 7 :** analyse des écarts et causes
Rédiger un document en markdown réalisant l'analyse des écarts, puis l'étude des causes et enfin proposant des solutions :
- **planning prévisionnel VS planning réel**
    Réaliser une comparaison de la date de mise en œuvre prévisionnelle comparée à l'échéance réelle.
    En cas de dérapage, détailler les raisons à l'origine d'une dérive.
    Est-ce un fait aléatoire ? Une cause qui pouvait être anticipée ?
    Quelles mesures prendre pour éviter que cela se reproduise ?
    A l'inverse, si les délais ont été surestimés, identifier le pourquoi de cette situation.
- **ressources prévues VS ressources utilisées**
    Revenir sur les moyens humains, organisationnels, techniques… dédiés à la conduite de ce projet.
    Faire le bilan de ce qui a réellement été consommé.
    Enrichir le constat à l'aide de commentaires expliquant les écarts.
- **résultats attendus VS résultats obtenus**
    Associer les résultats et commenter les écarts négatifs comme positifs.
    Pourquoi tel objectif n'a pas été atteint ?
    Ou au contraire : quelles sont les raisons qui expliquent un tel succès ?

​	==➛ **échéance :** mardi 17/03, en fin de journée==


<div style="page-break-after:always"></div>

### 4.8. Présentation finale

Le projet se termine par une présentation en équipe devant l'ensemble du groupe, le mercredi 18/03, en deux parties :

- **1re partie :** 30 mn de présentation de l'application devant le groupe et formateurs :
    - gestion de la planification avec GitLab,
    - répartition des tâches,
    - application complète et fonctionnelle,
    - toutes les fonctionnalités obligatoires implémentées et déployées,
    - scénarisation de la présentation, explications sur la méthode, explications techniques,
    - analyse des écarts,
    - bilan de groupe et ouverture.
- **2e partie :** 20 mn d'échanges avec le jury et les collègues sur les aspects techniques et méthodologiques.

​	==➛ **échéance :** présentation finale le mercredi 18/03==



<div style="page-break-after:always"></div>

## 5. Échéances, rendus et critères d'évaluation

| Rendu                                                | Échéance                               |
| ---------------------------------------------------- | -------------------------------------- |
| **Rendu 1** : charte, note et cahier des charges     | Dimanche 30/11/2025                    |
| **Rendu 2** : planification du projet                | Mardi 09/12/2025                       |
| **Audit 1**                                          | Vendredi 12/12/2025                    |
| **Rendu 3** : documentation environnement de travail | Dimanche 09/01/2026                    |
| **Rendu 4** : dossier d'analyse                      | Vredredi 09/01/2026, en fin de journée |
| **Rendu 5** : frontend React                         | Mercredi 21/01/2026, en fin de journée |
| **Audit 2**                                          | Jeudi 22/01/2026                       |
| **Audit 3**                                          | Mercredi 18/02/2026                    |
| **Audit 4**                                          | Mardi 03/03/2026                       |
| **Rendu 6** : code final et mise en ligne            | Dimanche 15/03/2026                    |
| **Rendu 7** : analyse des écarts                     | Mardi 17/03/2026                       |
| Présentation finale                                  | Mercredi 18/03/2026                    |


<div style="page-break-after:always"></div>

### 5.1. Gestion de projet

**Critères d'évaluation :**

<img src="./Medias/2e-projet/1.GestionProjet.png" style="zoom: 72%" />


<div style="page-break-after:always"></div>

### 5.2. Dossier d'étude

**Critères d'évaluation :**

<img src="./Medias/2e-projet/2.DossierEtude.png" style="zoom: 72%" />


<div style="page-break-after:always"></div>

### 5.3. Avancement du projet

**Critères d'évaluation :**

<img src="./Medias/2e-projet/3.AvancementProjet.png" style="zoom: 72%" />


<div style="page-break-after:always"></div>

### 5.4. Codage

**Critères d'évaluation :**

<img src="./Medias/2e-projet/4.Codage.png" style="zoom: 88%" />


<div style="page-break-after:always"></div>

### 5.5. Intégration et déploiement

**Critères d'évaluation :**

<img src="./Medias/2e-projet/5.IntegrationDeploiement.png" style="zoom: 102%" />




### 5.6. présentation finale

**Critères d'évaluation :**

<img src="./Medias/2e-projet/6.PresentationFinale.png" style="zoom: 72%" />



<div style="page-break-after:always"></div>

## 6. Conventions et normes

Dans le cadre d'une approche professionnelle, un développement raisonnable ne peut se concevoir sans règles de développement. Concrètement, les normes à appliquer dans les projets seront celles définies par la société Alsacréation sur son site [Kiwipedia]( https://github.com/alsacreations/kiwipedia), avec en particulier :

- [**Guidelines Git**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/git.md)
- [**Guidelines HTML**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/html.md)
- [**Guidelines CSS**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/css.md)
- [**Guidelines Écoconception**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/ecoconception.md)
- [**Guidelines Webdesign**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/webdesign.md)
- [**Guidelines JavaScript**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/javascript.md)
- [**Guidelines TypeScript**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/typescript.md)
- [**Guidelines Sécurité HTTP**](https://github.com/alsacreations/kiwipedia/blob/main/guidelines/http-security.md)


Ce projet cible la stack JavaScript (React / NodeJS / Express) en séparant clairement le front-end React du back-end Node/Express, en facilitant le déploiement, les tests et l'intégration continue. L'arborescence recommandée pour le projet est la suivante (adaptable selon les choix techniques) :

```bash
monProjet/
├── .git/                       # Dossier de suivi de version git
├── .gitignore                  # Fichiers à ignorer par Git
├── .env                        # Variables d'environnement
│
├── frontend/                   # Application React
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/           # Appels API
│   │   └── styles/
│   ├── package.json
│   └── README.md
│
├── backend/                    # API Express / NodeJS
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── models/             # SQL
│   │   ├── middlewares/
│   │   └── utils/
│   ├── database/               # Gestion de la base de données
│   │   ├── migrations/         # Script de création de la base de données
│   │   ├── seeders/            # Jeux de données de test
│   │   └── scripts/            # Scripts utiles (seed, build, deploy)
│   ├── package.json
│   └── README.md
│
├── infra/                      # Docker, scripts de déploiement, compose
├── .github/                    # Actions CI/CD (optionnel)
│
├── tests/                      # Tests unitaires / intégration
│   ├── frontend/
│   └── backend/
│
├── docs/                       # Documentation complète
│   ├── projet/                 # Gestion de projet
│   │   └── planification.md
│   ├── technique/              # Guide développeur
│   │   ├── architecture.md     # Diagramme d'architecture globale
│   │   ├── conventions.md
│   │   ├── installations.md
│   │   ├── api.md
│   │   ├── diagrammes.md
│   │   ├── maitenance.md
│   │   └── déploiement.md      # Pipeline de déploiement
│   └── utilisateur/            # Guide utiliateur
│       ├── installation.md
│       ├── manuelAdminisration.md
│       └── manuelUtilisation.md
│
├── README.md                   # Présentation générale du projet
└── LICENSE                     # Licence du projet
```
