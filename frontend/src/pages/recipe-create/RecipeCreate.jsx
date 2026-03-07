import { useEffect, useState } from 'react';
import styles from './RecipeCreate.module.css';
import Button from '@/components/atoms/button/Button';
import PageHeader from '@/components/molecules/page-header/PageHeader';
import StepGeneralInfo from './StepGeneralInfo';
import StepIngredients from './StepIngredients';
import StepPreparation from './StepPreparation';
import StepFinal from './StepFinal';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import useLoginStore from '@/stores/loginStore';
import Stepper from '@/components/atoms/stepper/Stepper';

/**
 * RecipeCreate page
 *
 * @returns {JSX.Element}
 * @todo points d'étapes
 */
const RecipeCreate = () => {
  const [step, setStep] = useState(1);
  const { recipe, setRecipeFields, resetRecipe } = useCreateRecipeStore();
  const { user } = useLoginStore();
  const { handleSubmitRecipe } = useCreateRecipeActions();

  const navigate = useNavigate();

  const handleSaveDraft = async () => {
    // call fonction handleSubmitRecipe
    handleSubmitRecipe('draft');
  };

  useEffect(() => {
    if (!user?.userId) return;
    if (recipe.authorId && recipe.authorId !== user?.userId) {
      resetRecipe();
    } else if (!recipe.authorId) {
      setRecipeFields({ authorId: user?.userId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId, recipe.authorId]);
  const getStepMessage = () => {
    switch (step) {
      case 1:
        return 'Étape 1/4 : Informations générales';
      case 2:
        return 'Étape 2/4 : Ingrédients';
      case 3:
        return 'Étape 3/4 : Préparation';
      case 4:
        return 'Étape 4/4 : Finalisation';
      default:
        return 'Étape inconnue';
    }
  };

  const renderStepForm = () => {
    switch (step) {
      case 1:
        return <StepGeneralInfo setStep={setStep} />;
      case 2:
        return <StepIngredients setStep={setStep} />;
      case 3:
        return <StepPreparation setStep={setStep} />;
      case 4:
        return <StepFinal setStep={setStep} />;
      default:
        return null;
    }
  };
  return (
    <>
      {/* TODO : add état avancement */}
      <PageHeader
        title="Créer une recette"
        subtitle={getStepMessage()}
        actionButton={{
          text: 'Annuler',
          onClick: () => {
            toast.info('Annulation de la création de recette');
            resetRecipe();
            navigate('/my-recipes');
          },
          variant: 'primary',
        }}
      >
        <Stepper steps={4} currentStep={step} onStepChange={setStep} />{' '}
      </PageHeader>
      <section className={styles.createRecipe}>
        {renderStepForm()}
        <div className={styles.buttonsContainer}>
          <Button type="button" onClick={handleSaveDraft} variant="secondary">
            Sauvegarder le brouillon
          </Button>
        </div>
      </section>
    </>
  );
};

export default RecipeCreate;
