# Automatisation GitLab - Création des tickets

Ce projet automatise la création de 35 tickets dans GitLab pour le projet Batch Cooking.

## 📋 Prérequis

- Python 3.10+ (tu as 3.14 ✅)
- Accès Internet
- Token GitLab avec permissions `api` ✅

## 🚀 Installation rapide

### 1. Cloner ou télécharger ce dossier

```bash
cd ~/gitlab-automation
```

### 2. Créer et activer l'environnement virtuel

```bash
python3 -m venv venv
source venv/bin/activate  # Sur Linux/Mac
```

### 3. Installer les dépendances

```bash
pip install -r requirements.txt
```

## ⚙️ Configuration

### 1. Configurer les credentials

Édite le fichier `config.json` avec tes informations :

```json
{
  "gitlab_url": "https://gitlab.com",
  "project_id": "kitadeve/projetc-cda",
  "private_token": "TON_TOKEN_ICI"
}
```

**⚠️ IMPORTANT** : Ne commite JAMAIS ce fichier ! Il est déjà dans `.gitignore`.

### 2. Vérifier les labels

Lance le script de vérification :

```bash
python verify_labels.py
```

Ce script va :
- Se connecter à GitLab
- Lister tous les labels existants
- Vérifier s'ils correspondent aux labels attendus

Si des labels manquent, le script te le dira.

## 🎯 Utilisation

### Mode dry-run (recommandé pour la première fois)

```bash
python create_issues.py --dry-run
```

Ce mode simule la création sans rien créer réellement. Il affiche ce qui serait créé.

### Mode réel - Création des tickets

```bash
python create_issues.py
```

Le script va :
1. Charger les données depuis `data/tasks.json`
2. Vérifier que les milestones existent
3. Créer les 35 tickets un par un avec :
   - Titre
   - Description complète
   - Labels corrects
   - Milestone assigné
   - Dates de début/fin
   - Temps estimé
   - Priorité

### Créer seulement une milestone spécifique

```bash
python create_issues.py --milestone "M1"
```

Options disponibles :
- `M1` : Conception & Design (9 tickets)
- `M2` : Setup React (9 tickets)
- `M3` : Composants avancés (7 tickets)
- `M4` : Pages & Intégration (10 tickets)

## 📁 Structure du projet

```
gitlab-automation/
├── README.md              # Ce fichier
├── requirements.txt       # Dépendances Python
├── config.json           # Configuration (À CRÉER - voir .gitignore)
├── config.example.json   # Exemple de configuration
├── .gitignore            # Fichiers à ignorer
├── verify_labels.py      # Script de vérification
├── create_issues.py      # Script principal
├── data/
│   └── tasks.json        # Données des 35 tâches
└── utils/
    ├── __init__.py
    ├── gitlab_client.py  # Client API GitLab
    └── task_mapper.py    # Mapping labels/milestones
```

## 🐛 Dépannage

### Erreur d'authentification
- Vérifie que ton token est correct dans `config.json`
- Vérifie que le token a les permissions `api`

### Milestone introuvable
- Vérifie que les milestones sont créés dans GitLab
- Vérifie que les noms correspondent exactement

### Label introuvable
- Lance `python verify_labels.py` pour voir les labels manquants
- Crée les labels manquants dans GitLab

## 📊 Suivi de la création

Le script affiche en temps réel :
- ✅ Ticket créé avec succès
- ⏭️ Ticket ignoré (déjà existant)
- ❌ Erreur lors de la création

À la fin, un résumé complet est affiché.

## 🔒 Sécurité

- Le fichier `config.json` n'est JAMAIS commité (`.gitignore`)
- Ton token reste local sur ta machine
- Utilise toujours `--dry-run` la première fois

## 💡 Conseils

1. **Commence par le dry-run** pour vérifier que tout est OK
2. **Crée une milestone à la fois** pour tester
3. **Vérifie les labels** avant de lancer la création massive
4. **Garde une sauvegarde** : le script ne supprime rien, mais mieux vaut être prudent

---

**Prêt ?** Suis les étapes dans l'ordre et tout devrait bien se passer ! 🚀
