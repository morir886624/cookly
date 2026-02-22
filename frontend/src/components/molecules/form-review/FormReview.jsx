// components/form-review/FormReview.jsx
import { forwardRef, useEffect, useState } from 'react';
import styles from './FormReview.module.css';

import Button from '@/components/atoms/button/Button';
import FormGroup from '../form-group/FormGroup';
import Stars from '@/components/atoms/stars/Star';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';

import { maxLength } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';
import { toast } from 'react-toastify';
import useReviewActions from '@/hooks/useReviewActions';

/**
 * FormReview Component – Modal form used to create or edit a recipe review.
 *
 * Allows the user to submit:
 * - A text comment
 * - A quality rating (1-5)
 * - A perceived difficulty rating (1-3)
 *
 * In "edit" mode, the form is prefilled using initialData.
 * In "create" mode, the form starts empty.
 *
 * At least one field (rating, difficulty, or comment) must be provided.
 *
 * @component
 *
 * @param {object} props
 * @param {number|string} props.recipeId - ID of the recipe being reviewed
 * @param {'create'|'edit'} [props.mode='create'] - Determines whether the form creates or edits a review
 * @param {number} [props.reviewId] - Review ID (required for edit mode)
 * @param {object} [props.initialData] - Prefilled values for edit mode
 * @param {number|null} [props.initialData.rating] - Existing quality rating (1-5)
 * @param {number|null} [props.initialData.difficultyRating] - Existing perceived difficulty (1-3)
 * @param {string|null} [props.initialData.comment] - Existing review text
 * @param {function} props.onClose - Callback executed when the modal closes
 *
 * @returns {JSX.Element} Review creation or edition modal
 */
const FormReview = forwardRef(function FormReview(
  { recipeId, mode = 'create', reviewId, initialData, onClose },
  ref
) {
  const validationSchema = { comment: [maxLength(1000, 'Maximum 1000 caractères')] };

  const { addReview, updateReview } = useReviewActions();

  // Local state uses frontend naming convention
  const { values, errors, touched, handleChange, setFieldValue, handleBlur, handleSubmit, reset } =
    useFormControl({ rating: null, difficultyRating: null, comment: '' }, validationSchema);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // -----------------------------------------------------
  // Prefill edit mode
  // -----------------------------------------------------
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFieldValue('rating', initialData.rating ?? null);
      setFieldValue('difficultyRating', initialData.difficultyRating ?? null);
      setFieldValue('comment', initialData.comment ?? '');
    }
  }, [mode, initialData, setFieldValue]);

  // -----------------------------------------------------
  // Submit handler
  // -----------------------------------------------------
  const onSubmit = async (formValues) => {
    setIsSubmitting(true);

    try {
      // Convert frontend field names to backend field names
      const payload = {
        qualityRating: formValues.rating,
        perceivedDifficulty: formValues.difficultyRating,
        comment: formValues.comment?.trim() || null,
      };

      if (mode === 'edit') {
        // Update existing review
        await updateReview(reviewId, payload, recipeId);
      } else {
        // Create new review
        await addReview(recipeId, payload);
      }

      // Success: reset form and close modal
      reset();
      handleClose();
    } catch (error) {
      // Error handling is done in the store (toast notifications)
      if (import.meta.env.DEV) console.error('Error submitting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    ref?.current?.close();
    onClose?.();
  };

  const handleBackdropClick = (e) => {
    if (e.target === ref?.current && e.button === 0) {
      handleClose();
    }
  };

  return (
    <div className={styles.formReview}>
      <dialog ref={ref} onMouseDown={handleBackdropClick}>
        <div className={styles.reviewTitle}>
          <h3>{mode === 'edit' ? 'Modifier votre avis' : 'Donnez votre avis'}</h3>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FormGroup
            id="comment"
            type="textarea"
            label="Commentaire"
            value={values.comment}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.comment && errors.comment}
            placeholder="Partagez votre expérience avec cette recette..."
          />

          <div className={styles.icons}>
            <Stars rating={values.rating} onChange={(r) => setFieldValue('rating', r)} />

            <DifficultyHats
              value={values.difficultyRating}
              variant="review"
              onChange={(d) => setFieldValue('difficultyRating', d)}
            />
          </div>

          <div className={styles.buttonGroup}>
            <Button variant="secondary" type="button" onClick={handleClose} disabled={isSubmitting}>
              Annuler
            </Button>

            <Button variant="primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Envoi...' : mode === 'edit' ? 'Modifier' : 'Envoyer'}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
});

export default FormReview;
