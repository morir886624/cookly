import { forwardRef, useState } from 'react';
import { required, maxLength } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';
import useLoginStore from '@/stores/loginStore';
import { submitReport } from '@/services/api/reports';
import FormGroup from '../form-group/FormGroup';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import Button from '@/components/atoms/button/Button';
import styles from './FormSignaler.module.css';
import { toast } from 'react-toastify';

/**
 * FormSignaler Component
 *
 * Modal form for reporting recipes or reviews.
 * Reason is mandatory. Details are optional (with max length for security).
 *
 * @param {object} props
 * @param {'recipe'|'review'} props.type - Type of content being reported
 * @param {number|string} props.targetId - ID of the recipe or review
 * @param {number|string} props.authorId - ID of the content author
 * @param {Function} props.onClose - Callback to close the form
 * @param {ref} ref - Ref to the dialog element
 * @returns {JSX.element}
 */
const FormSignaler = forwardRef(function FormSignaler({ type, targetId, authorId, onClose }, ref) {
  const user = useLoginStore((s) => s.user);
  const token = useLoginStore((s) => s.token);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  // Check for details required for anyone but users. not sure about admin, need to check
  // TODO:
  const notIsUser = user?.role !== 'moderator';

  const options = [
    'Contenu inapproprié',
    'Spam ou publicité',
    'Harcèlement ou intimidation',
    'Discours de haine',
    'Désinformation',
    'Autre',
  ];

  const validationSchema = {
    reason: [required('Motif requis')],
    details: notIsUser
      ? [
          required('Détails requis pour les modérateurs et admin'),
          maxLength(500, 'Maximum 500 caractères'),
        ]
      : [maxLength(500, 'Maximum 500 caractères')],
  };
  const { values, errors, touched, handleChange, setFieldValue, handleBlur, handleSubmit, reset } =
    useFormControl({ reason: '', details: '' }, validationSchema);

  const onSubmit = async (formValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitReport(type, targetId, formValues, token, authorId);
      reset();
      onClose();
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (ref?.current) {
      ref.current.close();
    }
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === ref?.current) {
      handleClose();
    }
  };

  return (
    <div className={styles.formSignaler}>
      <dialog ref={ref} onClick={handleBackdropClick}>
        <div className={styles.reportFormContainer}>
          <div>
            <h3>Signaler {type === 'recipe' ? 'cette recette' : 'ce commentaire'}</h3>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.selectWrapper}>
              <label className={styles.formLabel}>
                Motif <span>*</span>
              </label>
              <InputSelect
                value={values.reason}
                onChange={(option) => setFieldValue('reason', option)}
                options={options}
                placeholder="Choisir depuis le menu"
                size="medium"
              />
              {touched.reason && errors.reason && (
                <span className={styles.fieldError}>{errors.reason}</span>
              )}
            </div>

            <FormGroup
              id="details"
              size="medium"
              type="textarea"
              required={user?.role !== 'user' ? true : false}
              label="Détails (optionnel)"
              value={values.details}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Expliquez le problème..."
              error={touched.details && errors.details ? errors.details : undefined}
              helper="Votre signalement sera examiné par notre équipe de modération."
            />

            <div className={styles.buttonGroup}>
              <Button variant="secondary" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" disabled={!values.reason || isSubmitting}>
                {isSubmitting ? 'Envoi...' : 'Signaler'}
              </Button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
});

export default FormSignaler;
