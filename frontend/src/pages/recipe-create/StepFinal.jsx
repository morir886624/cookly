import Button from '@/components/atoms/button/Button';
import styles from './RecipeCreate.module.css';
import RecipePreview from './RecipePreview';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';
import { useRef } from 'react';

/**
 * Step 4 — final submission step of recipe creation
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @param {function} props.onSubmit - Submit recipe callback
 * @param {boolean} props.isEditMode - Flag for edition mode
 * @returns {JSX.Element}
 */
const StepFinal = ({ setStep, onSubmit, isEditMode = false }) => {
  const confirmModalRef = useRef(null);

  return (
    <>
      <p>Aperçu de votre recette :</p>
      <RecipePreview />
      <div className={styles.finalButtons}>
        <div className={styles.btnPrecedentSuivant}>
          <Button type="button" disabled={!setStep} onClick={() => setStep?.(3)}>
            Précédent
          </Button>
          <Button type="button" onClick={() => confirmModalRef.current?.showModal()}>
            Soumettre
          </Button>
        </div>
      </div>

      <ConfirmModal
        ref={confirmModalRef}
        title={isEditMode ? 'Soumettre les modifications ?' : 'Soumettre la recette ?'}
        message={
          isEditMode
            ? 'Vos modifications seront envoyées en validation.'
            : 'Votre recette sera envoyée en validation.'
        }
        confirmText="Confirmer"
        cancelText="Annuler"
        onConfirm={onSubmit}
        onCancel={() => confirmModalRef.current?.close()}
      />
      {/* <InputSelect
    value={values.reason}
    onChange={(option) => setFieldValue('reason', option)}
    options={options}
    placeholder="Choisir depuis le menu"
    size="medium"
    /> */}
      {/* <RecipeDetails/> */}
    </>
  );
};

export default StepFinal;
