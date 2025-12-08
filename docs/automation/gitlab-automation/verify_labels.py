#!/usr/bin/env python3
"""
Script de vérification des labels et milestones GitLab
"""
import json
import sys
from utils import GitLabClient, TaskMapper


def load_config():
    """Charge la configuration depuis config.json"""
    try:
        with open('config.json', 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print("❌ Fichier config.json introuvable!")
        print("💡 Copie config.example.json vers config.json et remplis-le")
        sys.exit(1)


def main():
    """Point d'entrée principal"""
    print("🔍 Vérification de la configuration GitLab\n")
    
    # Charger la config
    config = load_config()
    
    # Connexion à GitLab
    try:
        client = GitLabClient(
            url=config['gitlab_url'],
            private_token=config['private_token'],
            project_id=config['project_id']
        )
    except Exception as e:
        print(f"❌ Erreur de connexion: {e}")
        sys.exit(1)
    
    # Vérifier les labels
    print("\n📋 Labels existants dans GitLab:")
    print("-" * 60)
    gitlab_labels = client.get_labels()
    
    # Grouper les labels par catégorie
    categories = {
        'categorie::': [],
        'fonctionnalite::': [],
        'status::': [],
        'P': []  # Pour P0::, P1::, etc.
    }
    
    for label in sorted(gitlab_labels):
        categorized = False
        for prefix in categories.keys():
            if label.startswith(prefix):
                categories[prefix].append(label)
                categorized = True
                break
        if not categorized:
            print(f"  ⚠️  Label non catégorisé: {label}")
    
    print("\n🏷️  Catégories de tâches:")
    for label in categories['categorie::']:
        print(f"  ✓ {label}")
    
    print("\n🎯 Domaines fonctionnels:")
    for label in categories['fonctionnalite::']:
        print(f"  ✓ {label}")
    
    print("\n📊 Statuts:")
    for label in categories['status::']:
        print(f"  ✓ {label}")
    
    print("\n🔥 Priorités:")
    for label in categories['P']:
        print(f"  ✓ {label}")
    
    # Vérifier les milestones
    print("\n" + "=" * 60)
    print("🎯 Milestones existants dans GitLab:")
    print("-" * 60)
    milestones = client.get_milestones()
    
    expected_milestones = [
        'M1 - Conception & Design',
        'M2 - Setup React & Composants de base',
        'M3 - Composants avancés & Organismes',
        'M4 - Pages & Intégration'
    ]
    
    for milestone_name in expected_milestones:
        if milestone_name in milestones:
            print(f"  ✅ {milestone_name} (ID: {milestones[milestone_name]})")
        else:
            print(f"  ❌ {milestone_name} - MANQUANT!")
    
    # Résumé
    print("\n" + "=" * 60)
    print("📊 Résumé:")
    print(f"  Labels trouvés: {len(gitlab_labels)}")
    print(f"  Milestones trouvés: {len(milestones)}/{len(expected_milestones)}")
    
    if len(milestones) == len(expected_milestones):
        print("\n✅ Configuration OK ! Tu peux lancer create_issues.py")
    else:
        print("\n⚠️  Il manque des milestones. Crée-les dans GitLab avant de continuer.")


if __name__ == '__main__':
    main()
