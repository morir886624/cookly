import RecipeSection from '@/components/organisms/recipe-section/RecipeSection';
import styles from './AdministrationPage.module.css';
import useAdministration from '@/hooks/useAdministration';
import { ADMINISTRATION_ACTIONS } from '@/utils/actionsConfig';
import { Settings } from 'lucide-react';
import useAdministrationActions from '@/hooks/useAdministrationActions';
import { useRef, useState } from 'react';
import FormSignaler from '@/components/molecules/form-signaler/FormSignaler';
import CollapsibleSection from '@/components/molecules/collapsible-section/CollapsibleSection';
import ReportCard from '@/components/molecules/report-card/ReportCard';
import { getResolutionLabel, getResolutionStyleVariant } from '@/utils/reportsResolutionLabels';

const AdministrationPage = () => {
  const refuseDialogRef = useRef(null);
  const [refuseTarget, setRefuseTarget] = useState(null);

  const {
    loading,
    error,
    pendingRecipes,
    updateStatus,
    hiddenReviewReports,
    hiddenRecipeReports,
    resolvedReports,
    removeReviewGroup,
    removeHiddenRecipeGroup,
  } = useAdministration();

  const getRecipePendingActions = () => ADMINISTRATION_ACTIONS.recipePending;

  const handleRefuse = (recipeId) => {
    const recipe = pendingRecipes.find((r) => r.id === recipeId);
    setRefuseTarget({ recipeId, authorId: recipe?.author?.id });
    refuseDialogRef.current?.showModal();
  };

  const { handleAdminActions: handlePendingActions, handleAdminReviewAction } =
    useAdministrationActions('pending', updateStatus, handleRefuse, removeReviewGroup);
  const { handleAdminActions: handleHiddenActions } = useAdministrationActions(
    'hidden',
    updateStatus,
    null,
    null,
    removeHiddenRecipeGroup
  );

  if (loading) return <div>Chargement...</div>;

  if (error) return <div>Erreur...</div>;

  return (
    <div className={styles.adminPage}>
      <title>Administration | Cookly</title>
      <meta name="description" content="Panneau d'administration Cookly : validation des recettes, gestion des signalements et des utilisateurs." />
      <div className={styles.heading}>
        <Settings size={48} />
        <h1>Administration</h1>
      </div>
      {/* Recettes à valider */}
      <RecipeSection
        title="Recettes à valider"
        recipes={pendingRecipes}
        getRecipeActions={getRecipePendingActions}
        handleRecipeAction={handlePendingActions}
        isAdmin={true}
        status="pending"
      />
      {/* recettes masquées */}
      <CollapsibleSection title="Recettes masquées" count={hiddenRecipeReports.length}>
        {hiddenRecipeReports.length === 0 ? (
          <p>Aucune recette masquée</p>
        ) : (
          hiddenRecipeReports.map((group) => (
            <ReportCard
              key={group.targetId}
              group={group}
              actions={ADMINISTRATION_ACTIONS.recipeHidden}
              onAction={handleHiddenActions}
            />
          ))
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Commentaires masqués" count={hiddenReviewReports.length}>
        {hiddenReviewReports.length === 0 ? (
          <p>Aucun commentaire signalé</p>
        ) : (
          hiddenReviewReports.map((group) => (
            <ReportCard
              key={group.targetId}
              group={group}
              actions={ADMINISTRATION_ACTIONS.review}
              onAction={handleAdminReviewAction}
            />
          ))
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Historique des signalements" count={resolvedReports.length}>
        {resolvedReports.length === 0 ? (
          <p>Aucun signalement traité</p>
        ) : (
          <>
            {resolvedReports.map((group) => (
              <div key={group.targetId} className={styles.resolvedCard}>
                <h3>Concerne : {group.type === 'recipe' ? 'Recette' : 'Commentaire'}</h3>
                <h4>&quot;{group.title}&quot;</h4>
                {group.author && <p>par {group.author}</p>}
                <p>
                  {group.reportCount} signalement{group.reportCount > 1 ? 's' : ''}
                </p>
                {group.reports?.[0]?.treatedByUser && (
                  <p>Traité par : {group.reports[0].treatedByUser.pseudonyme}</p>
                )}
                {(() => {
                  const resolution = group.reports?.[0]?.resolution ?? group.status;
                  const variant = getResolutionStyleVariant(resolution);
                  return (
                    <p className={`${styles.statusBadge} ${styles[variant]}`}>
                      {getResolutionLabel(resolution, group.style)}
                    </p>
                  );
                })()}
              </div>
            ))}
          </>
        )}
      </CollapsibleSection>

      <FormSignaler
        ref={refuseDialogRef}
        type="recipe"
        targetId={refuseTarget?.recipeId}
        authorId={refuseTarget?.authorId}
        onSuccess={() => updateStatus(refuseTarget.recipeId, 'pending', 'hidden')}
        onClose={() => refuseDialogRef.current?.close()}
      />
    </div>
  );
};

export default AdministrationPage;
