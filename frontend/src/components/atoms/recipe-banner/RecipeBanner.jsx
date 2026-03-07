import styles from './RecipeBanner.module.css';

const STATUSES_MESSAGES = {
  pending: 'Cette recette est en attente de validation',
  hidden: `Cette recette a été masquée par la modération. Veuillez la modifier pour tenter de la publier à nouveau. Les raison rapportées sont les suivantes :  `,
  draft: 'Brouillon - visible uniquement par vous',
};

const RecipeBanner = ({ status, reasons = [], userRole }) => {
  const isAdminOrMod = userRole === 'admin' || userRole === 'moderator';
  const message =
    status === 'hidden' && isAdminOrMod
      ? 'Cette recette est masquée suite à une modération.'
      : STATUSES_MESSAGES[status];
  if (!message) return;
  return (
    <div className={`${styles.recipeBanner} ${styles[status]}`}>
      <p>{message}</p>
      {reasons.length > 0 && !isAdminOrMod && (
        <ul className={styles.reasons}>
          {reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecipeBanner;
