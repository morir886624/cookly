import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import styles from './SessionRecipeCard.module.css';
import { X } from 'lucide-react';
import { useState } from 'react';
import { getRecipePlaceholder } from '@/utils/recipePlaceholders';
import { cloudinarySrcset, cloudinaryUrl } from '@/utils/cloudinaryUrl';

/**
 * SessionRecipeCard Molecule - Recipe management for shopping session
 *
 * Displays recipe photo, title, portions counter, and remove button.
 * Animates slide-left on removal. Parent handles undo via toast.
 *
 * @component
 * @param {object} props
 * @param {object} props.recipe - Recipe object { id, title, photoUrl, defaultServings }
 * @param {number} props.portions - Current portions in this session
 * @param {Function} props.onPortionChange - Callback: (newPortions: number) => void
 * @param {Function} props.onRemove - Callback when remove button clicked (parent handles removal)
 *
 * @returns {JSX.Element}
 *
 * @example
 * <SessionRecipeCard
 *   recipe={recipe}
 *   portions={8}
 *   onPortionChange={(p) => updateSessionRecipePortions(recipe.id, p)}
 *   onRemove={() => handleRemoveRecipe(recipe.id)}
 * />
 */
const SessionRecipeCard = ({ recipe, portions, onPortionChange, onRemove }) => {
  const [isRemoving, setIsRemoving] = useState(false);

  const handleRemove = async () => {
    setIsRemoving(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    onRemove();
  };

  const handleIncrement = () => {
    if (portions < 999) {
      onPortionChange(portions + 1);
    }
  };

  const handleDecrement = () => {
    if (portions > 1) {
      onPortionChange(portions - 1);
    }
  };

  const photoSrc = recipe?.photoUrl || getRecipePlaceholder(recipe?.tagsId || []);
  return (
    <div className={`${styles.sessionRecipeCard} ${isRemoving ? styles.removing : ''}`}>
      <div className={styles.photo}>
        <img
          src={cloudinaryUrl(photoSrc, { width: 400, height: 200 })}
          srcSet={cloudinarySrcset(photoSrc, [200, 400], { height: 200 })}
          sizes="(min-width: 768px) 30vw, 20vw"
          alt={recipe?.title || 'Pas de photo à afficher'}
        ></img>
      </div>
      <div className={styles.core}>
        <div className={styles.description}>
          <h2 className={styles.heading}>{recipe?.title || 'Erreur de chargement'}</h2>
          <PortionsCounter
            portions={portions}
            onDecrement={handleDecrement}
            onIncrement={handleIncrement}
          />
        </div>
        <button onClick={handleRemove} className={styles.action}>
          <X />
        </button>
      </div>
    </div>
  );
};

export default SessionRecipeCard;
