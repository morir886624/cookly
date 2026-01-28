import { useState } from 'react';
import styles from './FormReview.module.css';
import Button from '@/components/atoms/button/Button';
import FormGroup from '../form-group/FormGroup';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import { useReviewStore } from '@/stores/formReviewStore';

/**
 * FormReview Component
 *
 * Modal form allowing a user to submit a review for a recipe.
 * The review includes:
 * - a text comment
 * - a star rating
 * - a perceived difficulty level
 *
 * @component
 *
 * @example
 * <FormReview
 *   recipeId={42}
 *   onClose={() => setShowReviewForm(false)}
 * />
 *
 * @param {Object} props
 * @param {number|string} props.recipeId - ID of the reviewed recipe
 * @param {() => void} props.onClose - Callback to close the modal
 *
 * @returns {JSX.Element} Review submission modal
 */
function FormReview({ recipeId, onClose }) {
  /** Selected star rating (1–5) */
  const [rating, setRating] = useState(0);

  /** Review comment text */
  const [comment, setComment] = useState('');

  /** Selected difficulty value (1–3) */
  const [difficultyValue, setDifficultyValue] = useState(0);

  /** Store actions */
  const sendReview = useReviewStore((state) => state.sendReview);
  const isLoading = useReviewStore((state) => state.isLoading);

  /**
   * Handles form submission
   *
   * Prevents default browser submission and sends the review
   * payload to the backend through the Zustand store.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      rating,
      difficulty: difficultyValue,
      comment,
      recipeId
    };

    await sendReview(payload);
    onClose();
  };

  /**
   * Closes modal when clicking on the overlay background
   *
   * @param {React.MouseEvent<HTMLElement>} e - Mouse click event
   */
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains(styles.overlay)) {
      onClose();
    }
  };

  return (
    <section className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.formContainer}>
        <div className={styles.reviewTitle}>
          <h3>Donnez votre avis</h3>
        </div>

        {/* Review form */}
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <FormGroup
              label="Commentaire"
              type="textarea"
              placeholder="Partagez votre expérience..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className={styles.icons}>
            {/* Star rating selector */}
            <Stars
              rating={rating}
              onChange={setRating}
            />

            {/* Difficulty selector */}
            <DifficultyHats
              value={difficultyValue}
              onChange={setDifficultyValue}
            />
          </div>

          <div className={styles.buttonGroup}>
            <Button
              variant="secondary"
              type="button"
              onClick={onClose}
            >
              Annuler
            </Button>

            <Button
              variant="primary"
              type="submit"
              disabled={!rating || !difficultyValue || isLoading}
            >
              {isLoading ? 'Envoi...' : 'Envoyer'}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default FormReview;