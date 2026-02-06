import { forwardRef, useState } from 'react';
import styles from './FormReview.module.css';
import Button from '@/components/atoms/button/Button';
import FormGroup from '../form-group/FormGroup';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import { maxLength } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';
import useLoginStore from '@/stores/loginStore';
import useReviewStore from '@/stores/reviewStore';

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
 * @param {object} props
 * @param {number|string} props.recipeId - ID of the reviewed recipe
 * @param {() => void} props.onClose - Callback to close the modal
 *
 * @returns {JSX.Element} Review submission modal
 */
const FormReview = forwardRef(function FormReview({ recipeId, onClose }, ref) {
  // FIXME: Optimistic review display shows generic review card,
  // it should generate authorId as connected user to enable ownership check

  const validationSchema = { comment: [maxLength(1000, 'Maximum 1000 caractères')] };
  const token = useLoginStore((s) => s.token);
  const { addReview } = useReviewStore();
  const { values, errors, touched, handleChange, setFieldValue, handleBlur, handleSubmit, reset } =
    useFormControl({ rating: null, difficultyValue: null, comment: '' }, validationSchema);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const onSubmit = async (formValues) => {
    setIsSubmitting(true);
    // Call store action - it handles API, state update, and toasts
    await addReview(
      recipeId,
      {
        qualityRating: formValues.rating,
        perceivedDifficulty: formValues.difficultyValue,
        comment: formValues.comment,
      },
      token
    );
    reset();
    handleClose();
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (ref?.current) {
      ref.current.close();
    }
    onClose?.();
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleBackdropClick = (e) => {
    if (e.target === ref?.current && e.button === 0) {
      handleClose();
    }
  };

  return (
    <div className={styles.formReview}>
      <dialog ref={ref} onMouseDown={handleBackdropClick}>
        <div className={styles.reviewTitle}>
          <h3>Donnez votre avis</h3>
        </div>

        {/* Review form */}
        {/* React warning is false positive - ref only accessed in event handler */}
        {/* eslint-disable-next-line react-hooks/refs */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className={styles.formGroup}>
            <FormGroup
              id="comment"
              type="textarea"
              label="Commentaire"
              value={values.comment}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Partagez votre expérience..."
              error={touched.comment && errors.comment ? errors.comment : undefined}
            />
          </div>

          <div className={styles.icons}>
            {/* Star rating selector */}
            <Stars rating={values.rating} onChange={(rating) => setFieldValue('rating', rating)} />

            {/* Difficulty selector */}
            <DifficultyHats
              value={values.difficultyValue}
              variant="review"
              onChange={(difficulty) => setFieldValue('difficultyValue', difficulty)}
            />
          </div>

          <div className={styles.buttonGroup}>
            <Button variant="secondary" type="button" onClick={handleClose}>
              Annuler
            </Button>

            <Button
              variant="primary"
              type="submit"
              disabled={
                (!values.rating && !values.difficultyValue && !values.comment.trim()) ||
                isSubmitting
              }
            >
              {isSubmitting ? 'Envoi...' : 'Envoyer'}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
});
export default FormReview;
