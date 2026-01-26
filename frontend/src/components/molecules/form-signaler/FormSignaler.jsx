import { useState } from 'react';
import { Info } from 'lucide-react';
import styles from './FormSignaler.module.css';
import Input from '@/components/atoms/input/Input';
import Button from '@/components/atoms/button/Button';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import { create } from 'zustand';
import { toast } from 'react-toastify';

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
   */
  const handleSubmit = () => {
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
          <Button variant="secondary" onClick={handleCancel}>
            Annuler
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!selectedOption || isLoading}
          >
            {isLoading ? 'Envoi...' : 'Signaler'}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default FormSignaler;

/* -------------------------------------------------------------------------- */
/*                                ZUSTAND STORE                                */
/* -------------------------------------------------------------------------- */

/**
 * Zustand store for managing report submissions.
 *
 * Handles report sending, loading state and user feedback.
 *
 * @module useReportStore
 */
export const useReportStore = create((set) => ({
  /** Indicates whether a report is currently being sent */
  isLoading: false,

  /**
   * Sends a report to the backend API.
   *
   * @async
   * @function sendReport
   *
   * @param {Object} payload - Report payload.
   * @param {'recette'|'commentaire'} payload.type - Type de contenu signalé.
   * @param {number|string} payload.recipeId - ID du contenu signalé.
   * @param {number|string} payload.userId - ID de l’utilisateur.
   * @param {string} payload.reason - Motif du signalement.
   * @param {string} payload.details - Détails optionnels.
   * @param {string} payload.createdAt - Date ISO de création.
   *
   * @returns {Promise<void>}
   */
  sendReport: async (payload) => {
    set({ isLoading: true });

    try {
      const response = await fetch('/api/signalements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Erreur serveur');
      }

      toast.success('Signalement envoyé avec succès !');
    } catch (error) {
      console.error(error);
      toast.error('Une erreur est survenue, veuillez réessayer.');
    } finally {
      set({ isLoading: false });
    }
  }
}));
