import Button from '@/components/atoms/button/Button';
import styles from './RecipeCreate.module.css';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';
import RecipePreview from './RecipePreview';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useLoginStore from '@/stores/loginStore';

/**
 * Step 4 — final submission step of recipe creation
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @returns {JSX.Element}
 */
const StepFinal = ({ setStep }) => {
  const navigate = useNavigate();

  const { handleSubmitRecipe } = useCreateRecipeActions();
  const confirmModalRef = useRef(null);
  // step 4
  // status: darft = 1, pending = 2, publish = 3, hidden = 4
  const handleSubmit = async () => {
    // e.preventDefault();
    // call fonction handleSubmitRecipe
    handleSubmitRecipe('submit');
    setTimeout(() => navigate('/'), 1000);
  };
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
        title="Soumettre la recette ?"
        message="Votre recette sera envoyée en validation. Vous ne pourrez plus la modifier."
        confirmText="Confirmer"
        cancelText="Annuler"
        onConfirm={handleSubmit}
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
