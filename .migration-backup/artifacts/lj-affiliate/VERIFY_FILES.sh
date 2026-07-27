#!/bin/bash
# 🚀 SCRIPT DE VÉRIFICATION - Tous les fichiers créés

echo "🔍 Vérification des fichiers créés..."
echo ""

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Compteurs
created=0
missing=0

# Fonction de vérification
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        ((created++))
    else
        echo -e "${RED}✗${NC} $1 ${YELLOW}(MANQUANT)${NC}"
        ((missing++))
    fi
}

echo "📦 COMPOSANTS REACT:"
check_file "artifacts/lj-affiliate/src/components/AdminProductForm.tsx"
check_file "artifacts/lj-affiliate/src/components/AdminDashboardPDG.tsx"
check_file "artifacts/lj-affiliate/src/components/AdminSettingsPDG.tsx"
check_file "artifacts/lj-affiliate/src/components/OrderActions.tsx"
echo ""

echo "🔧 SERVICES:"
check_file "artifacts/lj-affiliate/src/lib/pdfEmailService.ts"
check_file "artifacts/lj-affiliate/src/lib/types.ts"
echo ""

echo "📚 DOCUMENTATION:"
check_file "artifacts/lj-affiliate/RESUME_FR.md"
check_file "artifacts/lj-affiliate/README_FEATURES.md"
check_file "artifacts/lj-affiliate/ARCHITECTURE.md"
check_file "artifacts/lj-affiliate/INTEGRATION_GUIDE.md"
check_file "artifacts/lj-affiliate/INTEGRATION_EXAMPLE.ts"
check_file "artifacts/lj-affiliate/DEPLOYMENT_CHECKLIST.md"
check_file "artifacts/lj-affiliate/INDEX.md"
echo ""

echo "🗄️ DATABASE:"
check_file "artifacts/lj-affiliate/DATABASE_MIGRATION.sql"
echo ""

echo "═══════════════════════════════════════════════════════════"
echo -e "Résultat: ${GREEN}$created créés${NC}, ${RED}$missing manquants${NC}"
echo "═══════════════════════════════════════════════════════════"
echo ""

if [ $missing -eq 0 ]; then
    echo -e "${GREEN}✅ Tous les fichiers sont prêts!${NC}"
    echo ""
    echo "📋 Prochaines étapes:"
    echo "1. Lire: RESUME_FR.md"
    echo "2. Exécuter: DATABASE_MIGRATION.sql dans Supabase"
    echo "3. Copier les 6 fichiers dans le projet"
    echo "4. Suivre: INTEGRATION_GUIDE.md"
    echo ""
else
    echo -e "${RED}⚠️  $missing fichiers manquent!${NC}"
    echo "Assurez-vous d'avoir créé tous les fichiers."
fi
