import ActionsPopover from '../actions-popover/ActionsPopover';
import styles from './IngredientsCards.module.css';
const IngredientsCards = ({ ingredient, onAction }) => {
  if (!ingredient) return <p>Erreur de chargement des ingredients</p>;

  const { id, categoryLabel, name, units } = ingredient;
  return (
    <div className={styles.ingredientsCards}>
      <ul className={styles.info}>
        <li>{name}</li>
        <li>Catégorie :{categoryLabel}</li>
        <li>Unités : {units.map((u) => u.label).join(', ')}</li>
      </ul>
      <ActionsPopover
        actions={['Modifier', 'Supprimer']}
        entityId={id}
        onAction={(actionLabel, entityId) =>
          onAction(actionLabel, entityId, ingredient, 'ingredient')
        }
      />
    </div>
  );
};

export default IngredientsCards;
