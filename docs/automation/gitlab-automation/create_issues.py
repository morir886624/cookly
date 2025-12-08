#!/usr/bin/env python3
"""
Script de création automatique des tickets GitLab
"""
import json
import sys
import argparse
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


def load_tasks():
    """Charge les tâches depuis les fichiers JSON par milestone"""
    tasks = []
    milestone_files = [
        'data/tasks_m1.json',
        'data/tasks_m2.json',
        'data/tasks_m3.json',
        'data/tasks_m4.json'
    ]
    
    for filename in milestone_files:
        try:
            with open(filename, 'r', encoding='utf-8') as f:
                data = json.load(f)
                tasks.extend(data['tasks'])
                print(f"  ✓ Chargé: {filename} ({len(data['tasks'])} tâches)")
        except FileNotFoundError:
            print(f"  ⚠️  Fichier non trouvé: {filename}")
            continue
        except json.JSONDecodeError as e:
            print(f"  ❌ Erreur dans {filename}: {e}")
            continue
    
    if not tasks:
        print("❌ Aucune tâche trouvée dans les fichiers JSON!")
        sys.exit(1)
    
    return tasks


def create_issue_from_task(client, task, milestones, dry_run=False):
    """
    Crée un ticket GitLab à partir d'une tâche
    
    Args:
        client: Instance de GitLabClient
        task: Dictionnaire contenant les infos de la tâche
        milestones: Dictionnaire des milestones {nom: id}
        dry_run: Si True, simule sans créer
        
    Returns:
        True si créé avec succès, False sinon
    """
    # Mapper les labels
    all_labels = [task['type']]
    all_labels.extend(task.get('labels_domaine', []))
    all_labels.append(task['priorite'])
    all_labels.append('a-faire')  # Statut par défaut
    
    gitlab_labels = TaskMapper.map_labels(all_labels)
    
    # Trouver le milestone
    milestone_name = TaskMapper.get_milestone_name(task['milestone'])
    milestone_id = milestones.get(milestone_name)
    
    if not milestone_id and not dry_run:
        print(f"⚠️  Milestone '{milestone_name}' introuvable pour '{task['titre']}'")
        return False
    
    # Formater la description
    description = TaskMapper.format_description(task)
    
    # Créer le ticket
    result = client.create_issue(
        title=task['titre'],
        description=description,
        labels=gitlab_labels,
        milestone_id=milestone_id,
        due_date=task.get('date_fin'),
        weight=task.get('temps_estime'),
        dry_run=dry_run
    )
    
    return result is not None or dry_run


def main():
    """Point d'entrée principal"""
    parser = argparse.ArgumentParser(
        description='Créer automatiquement les tickets GitLab'
    )
    parser.add_argument(
        '--dry-run',
        action='store_true',
        help='Simuler sans créer réellement les tickets'
    )
    parser.add_argument(
        '--milestone',
        type=str,
        choices=['M1', 'M2', 'M3', 'M4'],
        help='Créer seulement les tickets d\'un milestone spécifique'
    )
    
    args = parser.parse_args()
    
    if args.dry_run:
        print("🔍 MODE DRY-RUN: Simulation sans création réelle\n")
    
    print("🚀 Création des tickets GitLab\n")
    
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
    
    # Récupérer les milestones
    milestones = client.get_milestones()
    print(f"📊 {len(milestones)} milestones trouvés\n")
    
    # Charger les tâches
    tasks = load_tasks()
    print(f"📋 {len(tasks)} tâches à créer\n")
    
    # Filtrer par milestone si spécifié
    if args.milestone:
        tasks = [t for t in tasks if t['milestone'] == args.milestone]
        print(f"🎯 Filtre: Milestone {args.milestone} → {len(tasks)} tâches\n")
    
    # Créer les tickets
    print("=" * 60)
    created_count = 0
    skipped_count = 0
    error_count = 0
    
    for i, task in enumerate(tasks, 1):
        print(f"\n[{i}/{len(tasks)}] {task['titre']}")
        
        # Vérifier si existe déjà (sauf en dry-run)
        if not args.dry_run and client.issue_exists(task['titre']):
            print("  ⏭️  Ticket déjà existant, ignoré")
            skipped_count += 1
            continue
        
        # Créer le ticket
        success = create_issue_from_task(client, task, milestones, args.dry_run)
        
        if success:
            created_count += 1
        else:
            error_count += 1
    
    # Résumé
    print("\n" + "=" * 60)
    print("📊 Résumé:")
    print(f"  ✅ Créés: {created_count}")
    print(f"  ⏭️  Ignorés (déjà existants): {skipped_count}")
    print(f"  ❌ Erreurs: {error_count}")
    print(f"  📝 Total traité: {len(tasks)}")
    
    if args.dry_run:
        print("\n💡 Pour créer réellement, relance sans --dry-run")
    else:
        print("\n🎉 Création terminée!")


if __name__ == '__main__':
    main()
