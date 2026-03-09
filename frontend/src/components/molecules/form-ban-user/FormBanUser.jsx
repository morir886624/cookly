import { forwardRef, useState } from 'react';
import { required, maxLength } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';
import FormGroup from '../form-group/FormGroup';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import Button from '@/components/atoms/button/Button';
import styles from './FormBanUser.module.css';
import { Info, TriangleAlert } from 'lucide-react';

/**
 * FormBanUser Component
 *
 * Modal form for banning or suspending users.
 * Adapts fields based on type prop.
 *
 * @param {object} props
 * @param {'ban'|'suspend'} props.type - Type of action
 * @param {object} props.user - User to ban/suspend { userId, pseudonyme }
 * @param {Function} props.onSubmit - Callback with (userId, reason, until)
 * @param {Function} props.onClose - Callback to close the form
 * @param {ref} ref - Ref to the dialog element
 */
const FormBanUser = forwardRef(function FormBanUser({ type, user, onSubmit, onClose }, ref) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBan = type === 'ban';

  const motifOptions = [
    'Comportement inapproprié',
    'Spam ou publicité',
    'Harcèlement',
    'Contenu offensant',
    'Autre',
  ];

  const dureeOptions = [
    { label: '7 jours', value: 7 },
    { label: '30 jours', value: 30 },
    { label: '90 jours', value: 90 },
  ];

  // Validation schema - details required for ban, optional for suspend
  const validationSchema = isBan
    ? {
        motif: [required('Motif requis')],
        details: [required('Détails requis'), maxLength(500, 'Maximum 500 caractères')],
      }
    : {
        duree: [required('Durée requise')],
        raison: [maxLength(500, 'Maximum 500 caractères')],
      };

  const initialValues = isBan ? { motif: '', details: '' } : { duree: '', raison: '' };

  const { values, errors, touched, handleChange, setFieldValue, handleBlur, handleSubmit, reset } =
    useFormControl(initialValues, validationSchema);

  // Calculate ban end date
  const calculateUntilDate = () => {
    if (isBan) {
      // Permanent ban = year 2099
      return new Date('2099-12-31').toISOString();
    } else {
      // Suspension = now + selected days
      const days = parseInt(values.duree);
      const until = new Date();
      until.setDate(until.getDate() + days);
      return until.toISOString();
    }
  };

  const onFormSubmit = async (formValues) => {
    setIsSubmitting(true);

    const reason = isBan
      ? `${formValues.motif}: ${formValues.details}`
      : formValues.raison || `Suspension de ${formValues.duree} jours`;

    const until = calculateUntilDate();

    await onSubmit(user.userId, reason, until);

    reset();
    handleClose();
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (ref?.current) {
      ref.current.close();
    }
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === ref?.current && e.button === 0) {
      handleClose();
    }
  };

  // Check if form is valid for submit button
  const isFormValid = isBan ? values.motif && values.details : values.duree;

  return (
    <div className={styles.formBanUser}>
      <dialog ref={ref} onMouseDown={handleBackdropClick}>
        <div className={styles.formContainer}>
          <h3>
            {isBan ? 'Bannir' : 'Suspendre'} {user?.pseudonyme}
          </h3>

          {/*  eslint-disable-next-line react-hooks/refs */}
          <form onSubmit={handleSubmit(onFormSubmit)}>
            {isBan ? (
              <>
                {/* BAN: Motif dropdown */}
                <div className={styles.selectWrapper}>
                  <label className={styles.formLabel}>
                    Motif <span>*</span>
                  </label>
                  <InputSelect
                    value={values.motif}
                    onChange={(option) => setFieldValue('motif', option)}
                    options={motifOptions}
                    placeholder="Choisir depuis le menu"
                    size="medium"
                  />
                  {touched.motif && errors.motif && (
                    <span className={styles.fieldError}>{errors.motif}</span>
                  )}
                </div>

                {/* BAN: Details textarea */}
                <FormGroup
                  id="details"
                  size="medium"
                  type="textarea"
                  required
                  label="Détails"
                  value={values.details}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Expliquez le problème..."
                  error={touched.details && errors.details ? errors.details : undefined}
                />
              </>
            ) : (
              <>
                {/* SUSPEND: Duration dropdown */}
                <div className={styles.selectWrapper}>
                  <label className={styles.formLabel}>
                    Durée de suspension <span>*</span>
                  </label>
                  <InputSelect
                    value={values.duree}
                    onChange={(option) => setFieldValue('duree', option)}
                    options={dureeOptions.map((d) => d.label)}
                    placeholder="30 jours"
                    size="medium"
                  />
                  {touched.duree && errors.duree && (
                    <span className={styles.fieldError}>{errors.duree}</span>
                  )}
                </div>

                {/* SUSPEND: Reason textarea (optional) */}
                <FormGroup
                  id="raison"
                  size="medium"
                  type="textarea"
                  label="Raison"
                  value={values.raison}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Expliquez le problème..."
                  error={touched.raison && errors.raison ? errors.raison : undefined}
                />
              </>
            )}

            {/* Warning/Info message */}
            <div className={`${styles.warningMessage} ${isBan ? styles.danger : styles.info}`}>
              {isBan ? (
                <>
                  <TriangleAlert /> L&apos;utilisateur ne pourra plus accéder à son compte sans
                  action de votre part
                </>
              ) : (
                <>
                  <Info /> L&#39;utilisateur sera notifié
                </>
              )}
            </div>

            <div className={styles.buttonGroup}>
              <Button variant="secondary" onClick={handleClose}>
                Annuler
              </Button>
              <Button
                type="submit"
                variant={isBan ? 'danger' : 'primary'}
                disabled={!isFormValid || isSubmitting}
              >
                {isSubmitting ? 'Envoi...' : isBan ? 'Bannir' : 'Suspendre'}
              </Button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
});

export default FormBanUser;
