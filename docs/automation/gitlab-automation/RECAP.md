# 📦 Projet d'automatisation GitLab - Prêt à l'emploi !

## 🎉 Ce que tu as reçu

Un projet Python complet et bien organisé pour créer automatiquement tes 35 tickets GitLab.

### Structure du projet

```
gitlab-automation/
├── README.md                    # Documentation complète
├── QUICKSTART.md               # Guide de démarrage rapide ⭐
├── requirements.txt             # Dépendances Python
├── config.example.json          # Template de configuration
├── .gitignore                   # Protection du token
│
├── verify_labels.py             # ✅ Vérifier labels et milestones
├── create_issues.py             # ✅ Créer les tickets
├── generate_tasks_json.py       # ✅ Générer le JSON des tâches
│
├── data/
│   ├── tasks_template.json      # Template de tâche
│   └── tasks.json               # (À générer ou compléter)
│
└── utils/
    ├── __init__.py
    ├── gitlab_client.py         # Client API GitLab
    └── task_mapper.py           # Mapping labels/milestones
```

## ⚡ Démarrage ultra-rapide (5 minutes)

### 1. Télécharger le projet

Le dossier `gitlab-automation` est dans tes fichiers téléchargés.

### 2. Installer

```bash
cd gitlab-automation
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configurer

```bash
cp config.example.json config.json
```

Édite `config.json` et remplace `TON_TOKEN_ICI` par :
```
glpat-HT-HMAYNbVccUsrfa2DHk286MQp1Omo0czRmCw
```

### 4. Vérifier

```bash
python verify_labels.py
```

### 5. Créer (en test)

```bash
python create_issues.py --dry-run --milestone M1
```

### 6. Créer (pour de vrai)

```bash
python create_issues.py
```

## 📝 Ton tasks.json

Le fichier `generate_tasks_json.py` contient 3 exemples de tâches.

**Tu as 2 options :**

### Option A : Compléter manuellement (recommandé)

1. Copie le contenu du fichier `guide-import-gitlab.md` (que je t'ai aussi donné)
2. Adapte les 35 tickets au format JSON
3. Le template dans `data/tasks_template.json` montre la structure

### Option B : Me demander

Dis-moi et je te génère le JSON complet des 35 tâches !

## 🎯 Fonctionnalités du script

- ✅ Création automatique de tous les tickets
- ✅ Assignation automatique des labels (avec tes préfixes)
- ✅ Assignation des milestones
- ✅ Dates de début/fin
- ✅ Temps estimé
- ✅ Mode dry-run pour tester
- ✅ Filtrage par milestone
- ✅ Détection des doublons
- ✅ Gestion des erreurs

## 📚 Documentation

- **README.md** : Documentation complète avec exemples
- **QUICKSTART.md** : Guide pas-à-pas ultra-simple
- **Code commenté** : Tous les scripts sont documentés

## 🔒 Sécurité

- Token stocké localement seulement
- Fichier config.json ignoré par git
- Aucun commit de données sensibles

## 💡 Conseils

1. **Toujours commencer par --dry-run**
2. **Tester avec une milestone** (`--milestone M1`)
3. **Vérifier les labels** avant de lancer en masse
4. Le script ne supprime rien, il crée seulement

## 🐛 Support

Si tu as un problème :
1. Vérifie le README.md (section Dépannage)
2. Vérifie QUICKSTART.md
3. Lance `python verify_labels.py`
4. Demande-moi !

---

## 🎁 Bonus inclus

En plus de l'automatisation GitLab, tu as aussi :

- ✅ **Diagramme de Gantt dans Notion** avec 37 tâches
- ✅ **Guide d'import GitLab manuel** (si tu préfères)
- ✅ Base de données Notion configurée

---

**Tout est prêt !** Lance `python verify_labels.py` pour commencer ! 🚀
