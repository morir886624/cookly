import { useState } from 'react';
import { Info } from 'lucide-react';
import styles from './FormSignaler.module.css';
import Input from '@/components/atoms/input/Input';
import Button from '@/components/atoms/button/Button';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import { useReportStore } from '@/stores/reportStore';

/**
 * FormSignaler Component
 *
 * Displays a modal form allowing users to report a recipe or a comment.
 *
 * @component
 * @example
 * <FormSignaler
 *   type="recette"
 *   recipeId={123}
 *   userId={456}
 *   onClose={() => setShowForm(false)}
 * />
 *
 * @param {Object} props
 * @param {'recette'|'commentaire'} props.type - Type de contenu signalé.
 * @param {number|string} props.recipeId - ID de la recette ou du contenu.
 * @param {number|string} props.userId - ID de l’utilisateur.
 * @param {() => void} props.onClose - Callback pour fermer le formulaire.
 *
 * @returns {JSX.Element} Formulaire de signalement.
 */
function FormSignaler({ type, recipeId, userId, onClose }) {
  const [selectedOption, setSelectedOption] = useState('');
  const [details, setDetails] = useState('');

  const sendReport = useReportStore((state) => state.sendReport);
  const isLoading = useReportStore((state) => state.isLoading);

  const options = [
    'Contenu inapproprié',
    'Spam ou publicité',
    'Harcèlement ou intimidation',
    'Discours de haine',
    'Désinformation',
    'Autre'
  ];

  /**
   * Handles form submission
   *
   * @param {Event} e - Form submit event
   */
  const handleSubmit = (e) => {
    e.preventDefault(); // Empêche le reload de la page
    if (!selectedOption) return;

    const payload = {
      type,
      recipeId,
      userId,
      reason: selectedOption,
      details,
      createdAt: new Date().toISOString()
    };

    sendReport(payload);
    onClose();
  };

  /**
   * Resets form and closes modal
   */
  const handleCancel = () => {
    setSelectedOption('');
    setDetails('');
    onClose();
  };

  /**
   * Closes modal when clicking on overlay
   *
   * @param {MouseEvent} e
   */
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains(styles.overlay)) {
      onClose();
    }
  };

  return (
    <section className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.reportFormContainer}>
        <div className={styles.reportTitle}>
          <h3>
            Signaler {type === 'recette' ? 'cette recette' : 'ce commentaire'}
          </h3>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <div className={styles.selectWrapper}>
              <label className={styles.formLabel}>
                Motif <span>*</span>
              </label>
              <InputSelect
                value={selectedOption}
                onChange={(option) => setSelectedOption(option)}
                options={options}
                placeholder="Choisir depuis le menu"
                size="medium"
              />
            </div>

            <div className={styles.textarea}>
              <label className={styles.formLabel}>Détails (optionnel)</label>
              <Input
                size="medium"
                type="textarea"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Expliquez le problème..."
                status="default"
                className={styles.resize}
              />
            </div>
          </div>

          <div className={styles.infoBox}>
            <Info className={styles.infoIcon} />
            <p className={styles.infoText}>
              Votre signalement sera examiné par notre équipe de modération.
            </p>
          </div>

          <div className={styles.buttonGroup}>
            <Button
              variant="secondary"
              type="button"
              onClick={handleCancel}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={!selectedOption || isLoading}
            >
              {isLoading ? 'Envoi...' : 'Signaler'}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default FormSignaler;
