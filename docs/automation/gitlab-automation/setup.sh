#!/bin/bash
# Script d'installation automatique

echo "🚀 Installation de l'environnement GitLab Automation"
echo ""

# Vérifier Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 n'est pas installé"
    exit 1
fi

echo "✅ Python 3 trouvé: $(python3 --version)"
echo ""

# Créer venv
echo "📦 Création de l'environnement virtuel..."
python3 -m venv venv

# Activer venv
echo "⚡ Activation de l'environnement..."
source venv/bin/activate

# Installer dépendances
echo "📥 Installation des dépendances..."
pip install -q -r requirements.txt

echo ""
echo "✅ Installation terminée !"
echo ""
echo "💡 Prochaines étapes:"
echo "   1. source venv/bin/activate"
echo "   2. python verify_labels.py"
echo "   3. python create_issues.py --dry-run"
echo ""
echo "📖 Lis START_HERE.md pour les instructions complètes"
