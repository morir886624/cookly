"""
Mapper pour convertir les données des tâches en format GitLab
"""
from typing import Dict, List


class TaskMapper:
    """Convertit les tâches en format compatible GitLab"""
    
    # Mapping des labels selon tes conventions
    LABEL_MAPPING = {
        # Types de tâche
        'conception': 'categorie::conception',
        'design': 'categorie::design',
        'composant': 'categorie::composant',
        'page': 'categorie::page',
        'documentation': 'categorie::documentation',
        'infrastructure': 'categorie::infrastructure',
        
        # Domaines fonctionnels
        'auth': 'fonctionnalite::auth',
        'recettes': 'fonctionnalite::recettes',
        'recherche': 'fonctionnalite::recherche',
        'liste-courses': 'fonctionnalite::liste-courses',
        'moderation': 'fonctionnalite::moderation',
        'profil': 'fonctionnalite::profil',
        
        # Statuts
        'a-faire': 'status::a-faire',
        'en-cours': 'status::en-cours',
        'en-revue': 'status::en-revue',
        'bloque': 'status::bloque',
        
        # Priorités
        'p0::critique': 'P0::critique',
        'p1::haute': 'P1::haute',
        'p2::moyenne': 'P2::moyenne',
        'p3::basse': 'P3::basse',
    }
    
    # Mapping des milestones
    MILESTONE_MAPPING = {
        'M1': 'M1 - Conception & Design',
        'M2': 'M2 - Setup React & Composants de base',
        'M3': 'M3 - Composants avancés & Organismes',
        'M4': 'M4 - Pages & Intégration',
    }
    
    @classmethod
    def map_labels(cls, task_labels: List[str]) -> List[str]:
        """
        Convertit les labels de la tâche en labels GitLab
        
        Args:
            task_labels: Liste des labels bruts de la tâche
            
        Returns:
            Liste des labels GitLab formatés
        """
        mapped_labels = []
        for label in task_labels:
            # Nettoyer le label (enlever accents déjà fait dans les données)
            clean_label = label.lower().strip()
            
            if clean_label in cls.LABEL_MAPPING:
                mapped_labels.append(cls.LABEL_MAPPING[clean_label])
            else:
                # Si pas de mapping trouvé, utiliser tel quel
                print(f"⚠️  Label non mappé: {label}")
                mapped_labels.append(label)
        
        return mapped_labels
    
    @classmethod
    def get_milestone_name(cls, milestone_short: str) -> str:
        """
        Obtient le nom complet du milestone
        
        Args:
            milestone_short: Code court (M1, M2, etc.)
            
        Returns:
            Nom complet du milestone
        """
        return cls.MILESTONE_MAPPING.get(milestone_short, milestone_short)
    
    @classmethod
    def format_description(cls, task: Dict) -> str:
        """
        Formate la description du ticket pour GitLab (Markdown)
        
        Args:
            task: Dictionnaire contenant les infos de la tâche
            
        Returns:
            Description formatée en Markdown
        """
        desc = f"## Objectif\n\n{task['objectif']}\n\n"
        
        if task.get('criteres_acceptation'):
            desc += "## Critères d'acceptation\n\n"
            for critere in task['criteres_acceptation']:
                desc += f"- [ ] {critere}\n"
            desc += "\n"
        
        if task.get('dependances') and task['dependances'] != 'Aucune':
            desc += f"## Dépendances\n\n{task['dependances']}\n\n"
        
        if task.get('ressources'):
            desc += f"## Ressources\n\n{task['ressources']}\n\n"
        
        if task.get('notes'):
            desc += f"## Notes\n\n{task['notes']}\n\n"
        
        # Footer
        desc += "---\n\n"
        desc += f"**Temps estimé:** {task['temps_estime']}h\n"
        desc += f"**Milestone:** {task['milestone']}\n"
        
        return desc
