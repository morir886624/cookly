import Tag from '@/components/atoms/tag/Tag';
import ActionsPopover from '../actions-popover/ActionsPopover';
import styles from './TagsCards.module.css';
const TagsCards = ({ tag, onAction }) => {
  if (!tag) return <p>Erreur de chargement des tags</p>;

  const { id, label, recipeCount } = tag;
  return (
    <div className={styles.tagsCards}>
      <div className={styles.info}>
        <Tag label={label} />
        Utilisé dans {recipeCount} recettes
      </div>
      <ActionsPopover
        actions={['Modifier', 'Supprimer']}
        entityId={id}
        onAction={(actionLabel, entityId) => onAction(actionLabel, entityId, tag, 'tag')}
      />
    </div>
  );
};

export default TagsCards;
