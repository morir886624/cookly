# 🚀 Démarrage Rapide

## Étape 1 : Préparation (2 min)

```bash
cd ~/
# Télécharge et extrais le dossier gitlab-automation
cd gitlab-automation

# Créer l'environnement virtuel
python3 -m venv venv
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt
```

## Étape 2 : Configuration (1 min)

```bash
# Copier le fichier de config
cp config.example.json config.json

# Éditer avec ton token
nano config.json
# OU
code config.json
```

Remplace `TON_TOKEN_ICI` par : `glpat-HT-HMAYNbVccUsrfa2DHk286MQp1Omo0czRmCw`

## Étape 3 : Vérification (1 min)

```bash
# Vérifier les labels et milestones
python verify_labels.py
```

Tu devrais voir :
- ✅ Liste de tous tes labels avec préfixes
- ✅ Les 4 milestones M1, M2, M3, M4

## Étape 4 : Générer les tâches (30 sec)

```bash
# Générer le fichier tasks.json avec les 35 tâches
python generate_tasks_json.py
```

**⚠️ IMPORTANT** : Ce script contient seulement 3 tâches en exemple. Tu dois :

### Option A : Compléter manuellement (recommandé)

1. Ouvre `data/tasks.json`
2. Copie-colle les tâches depuis `guide-import-gitlab.md` (Section "Tickets")
3. Adapte au format JSON (je t'ai mis un exemple dans le fichier)

### Option B : Me demander le fichier complet

Je peux te générer le JSON complet des 35 tâches si tu préfères !

## Étape 5 : Test en dry-run (30 sec)

```bash
# Simuler la création (ne crée rien)
python create_issues.py --dry-run
```

Vérifie que tout semble OK.

## Étape 6 : Création réelle ! 🎉

```bash
# Créer TOUS les tickets
python create_issues.py

# OU créer seulement M1 pour tester
python create_issues.py --milestone M1
```

## 📊 Suivi

Le script affiche en temps réel :
- ✅ Ticket créé
- ⏭️ Ticket ignoré (déjà existant)
- ❌ Erreur

À la fin : résumé complet.

## 🐛 Problèmes ?

### Token invalide
- Vérifie que tu as bien copié le token complet
- Vérifie qu'il a les permissions `api`

### Milestone introuvable
- Lance `python verify_labels.py`
- Crée les milestones manquants dans GitLab

### Module introuvable
- Vérifie que le venv est activé : `source venv/bin/activate`
- Réinstalle : `pip install -r requirements.txt`

---

**Questions ?** Demande-moi ! 🚀
