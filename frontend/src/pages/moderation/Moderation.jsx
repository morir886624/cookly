import useModeration from '@/hooks/useModeration';
import styles from './Moderation.module.css';
import useModerationActions from '@/hooks/useModerationActions';
import { Check, Hourglass, ShieldHalf } from 'lucide-react';
import CollapsibleSection from '@/components/molecules/collapsible-section/CollapsibleSection';
import { MODERATOR_ACTIONS } from '@/utils/actionsConfig';
import ReportCard from '@/components/molecules/report-card/ReportCard';
import { getResolutionLabel, getResolutionStyleVariant } from '@/utils/reportsResolutionLabels';

/**
 * Moderation dashboard page — moderator/admin report management
 *
 * 3 collapsible sections:
 * - Recettes signalées: pending recipe reports with Masquer/Rejeter actions
 * - Commentaires signalés: pending comment reports with same actions
 * - Mes signalements: split into "En attente" (ReportCard with cancel action)
 *   and "Traités" (inline read-only cards showing status)
 *
 * @returns {JSX.Element}
 *
 * @example
 * // In router config:
 * <Route path="/moderation" element={<Moderation />} />
 *
 * // Data flow:
 * // useModeration() → fetches + groups reports → state
 * // useModerationActions(removeGroup, cancelPendingGroup) → action handlers
 * // ReportCard receives group + actions + onAction
 * @see {@link useModeration} for state management
 * @see {@link useModerationActions} for action handling
 * @see {@link ReportCard} for grouped report rendering
 * @see {@link CollapsibleSection} for expandable section wrapper
 * @requires role moderator|admin — route should be protected
 */
const Moderation = () => {
  const {
    recipeReports,
    commentReports,
    myPendingReports,
    myResolvedReports,
    cancelPendingGroup,
    loading,
    error,
    removeGroup,
  } = useModeration();
  const { handleModeratorAction } = useModerationActions(removeGroup, cancelPendingGroup);

  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur : {error}</div>;
  return (
    <div className={styles.moderation}>
      <title>Modération | Cookly</title>
      <meta name="description" content="Tableau de bord de modération des signalements de recettes et d'avis." />
      <div className={styles.heading}>
        <ShieldHalf size={48} />
        <h1>Modération</h1>
      </div>

      <CollapsibleSection title="Recettes signalées" count={recipeReports.length}>
        {recipeReports.length === 0 ? (
          <p>Aucun signalement en attente</p>
        ) : (
          recipeReports.map((group) => (
            <ReportCard
              key={group.targetId}
              group={group}
              actions={MODERATOR_ACTIONS.recipe}
              onAction={handleModeratorAction}
            />
          ))
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Commentaires signalés" count={commentReports.length}>
        {commentReports.length === 0 ? (
          <p>Aucun signalement en attente</p>
        ) : (
          commentReports.map((group) => (
            <ReportCard
              key={group.targetId}
              group={group}
              actions={MODERATOR_ACTIONS.review}
              onAction={handleModeratorAction}
            />
          ))
        )}
      </CollapsibleSection>

      <CollapsibleSection
        title="Mes signalements"
        count={myPendingReports.length + myResolvedReports.length}
        className={styles.noPaddingX}
        variant="stack"
      >
        {myPendingReports.length > 0 && (
          <section className={`${styles.myReports} ${styles.pending}`}>
            <div className={styles.heading}>
              <Hourglass />
              <p>En attente admin :</p>
            </div>
            <div className={styles.list}>
              {myPendingReports.map((group) => (
                <ReportCard
                  key={group.targetId}
                  group={group}
                  actions={MODERATOR_ACTIONS.myPending}
                  onAction={handleModeratorAction}
                />
              ))}
            </div>
          </section>
        )}

        {myResolvedReports.length > 0 && (
          <section className={`${styles.myReports} ${styles.resolved}`}>
            <div className={styles.heading}>
              <Check />
              <p>Traités</p>
            </div>
            <div className={styles.list}>
              {myResolvedReports.map((group) => (
                <div key={group.targetId} className={styles.resolvedCard}>
                  <h3>Concerne : {group.type === 'recipe' ? 'Recette' : 'Commentaire'}</h3>
                  <h4>&quot;{group.title}&quot;</h4>
                  {group.author && <p>par {group.author}</p>}
                  <p>
                    {group.reportCount} signalement{group.reportCount > 1 ? 's' : ''}
                  </p>
                  {group.reports[0]?.treatedByUser && (
                    <p>Traité par : {group.reports[0].treatedByUser.pseudonyme}</p>
                  )}{' '}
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
            </div>
          </section>
        )}

        {myPendingReports.length === 0 && myResolvedReports.length === 0 && (
          <p>Aucun signalement</p>
        )}
      </CollapsibleSection>
    </div>
  );
};

export default Moderation;
