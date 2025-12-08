"""
Client pour interagir avec l'API GitLab
"""
import gitlab
from typing import List, Dict, Optional


class GitLabClient:
    """Client pour gérer les interactions avec GitLab"""
    
    def __init__(self, url: str, private_token: str, project_id: str):
        """
        Initialise le client GitLab
        
        Args:
            url: URL de GitLab (ex: https://gitlab.com)
            private_token: Token d'accès personnel
            project_id: ID ou chemin du projet (ex: username/projet)
        """
        self.gl = gitlab.Gitlab(url, private_token=private_token)
        self.gl.auth()
        self.project = self.gl.projects.get(project_id)
        print(f"✅ Connecté au projet: {self.project.name}")
    
    def get_labels(self) -> List[str]:
        """
        Récupère tous les labels du projet
        
        Returns:
            Liste des noms de labels
        """
        labels = self.project.labels.list(get_all=True)
        return [label.name for label in labels]
    
    def get_milestones(self) -> Dict[str, int]:
        """
        Récupère tous les milestones du projet
        
        Returns:
            Dictionnaire {nom_milestone: id_milestone}
        """
        milestones = self.project.milestones.list(state='active', get_all=True)
        return {m.title: m.id for m in milestones}
    
    def create_issue(
        self,
        title: str,
        description: str,
        labels: List[str],
        milestone_id: Optional[int] = None,
        due_date: Optional[str] = None,
        weight: Optional[int] = None,
        dry_run: bool = False
    ) -> Optional[Dict]:
        """
        Crée un ticket (issue) dans GitLab
        
        Args:
            title: Titre du ticket
            description: Description complète
            labels: Liste des labels à assigner
            milestone_id: ID du milestone
            due_date: Date de fin (format YYYY-MM-DD)
            weight: Poids/temps estimé en heures
            dry_run: Si True, simule sans créer
            
        Returns:
            Dictionnaire avec les infos du ticket créé (ou None si dry_run)
        """
        if dry_run:
            print(f"\n[DRY-RUN] Création simulée:")
            print(f"  Titre: {title}")
            print(f"  Labels: {', '.join(labels)}")
            print(f"  Milestone ID: {milestone_id}")
            print(f"  Date fin: {due_date}")
            print(f"  Temps estimé: {weight}h")
            return None
        
        try:
            issue_data = {
                'title': title,
                'description': description,
                'labels': labels,
            }
            
            if milestone_id:
                issue_data['milestone_id'] = milestone_id
            if due_date:
                issue_data['due_date'] = due_date
            if weight:
                issue_data['weight'] = weight
            
            issue = self.project.issues.create(issue_data)
            print(f"✅ Ticket créé: #{issue.iid} - {title}")
            return {
                'iid': issue.iid,
                'id': issue.id,
                'web_url': issue.web_url
            }
        except gitlab.exceptions.GitlabCreateError as e:
            print(f"❌ Erreur lors de la création: {e}")
            return None
    
    def issue_exists(self, title: str) -> bool:
        """
        Vérifie si un ticket avec ce titre existe déjà
        
        Args:
            title: Titre du ticket à vérifier
            
        Returns:
            True si le ticket existe, False sinon
        """
        issues = self.project.issues.list(search=title, get_all=True)
        return any(issue.title == title for issue in issues)
