import Button from '@/components/atoms/button/Button';
import styles from './RecipeCreate.module.css';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';

/**
 * Step 4 — final submission step of recipe creation
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @returns {JSX.Element}
 */
const StepFinal = ({ setStep }) => {
  const { handleSubmitRecipe } = useCreateRecipeActions();
  // step 4
  // status: darft = 1, pending = 2, publish = 3, hidden = 4
  const handleSubmit = async (e) => {
    e.preventDefault();
    // call fonction handleSubmitRecipe
    handleSubmitRecipe('submit');
  };
  return (
    <>
      <div className={styles.btnPrecedentSuivant}>
        <Button type="button" disabled={!setStep} onClick={() => setStep?.(3)}>
          Précédent
        </Button>
        <Button type="button" onClick={handleSubmit}>
          Soumettre
        </Button>
      </div>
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
