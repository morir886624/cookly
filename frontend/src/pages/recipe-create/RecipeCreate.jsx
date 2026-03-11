import { useEffect, useState } from 'react';
import styles from './RecipeCreate.module.css';
import Button from '@/components/atoms/button/Button';
import PageHeader from '@/components/molecules/page-header/PageHeader';
import StepGeneralInfo from './StepGeneralInfo';
import StepIngredients from './StepIngredients';
import StepPreparation from './StepPreparation';
import StepFinal from './StepFinal';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import Stepper from '@/components/atoms/stepper/Stepper';
import { fetchRecipeForEdit } from '@/services/api';

/**
 * RecipeCreate page
 *
 * @returns {JSX.Element}
 */
const RecipeCreate = () => {
  const [step, setStep] = useState(1);
  const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);
  const [targetRecipeId, setTargetRecipeId] = useState(null);
  const { id } = useParams();
  const recipeId = Number(id);
  const isEditMode = Number.isFinite(recipeId) && recipeId > 0;
  const { resetRecipe, setRecipe } = useCreateRecipeStore();
  const { handleSubmitRecipe } = useCreateRecipeActions();

  const navigate = useNavigate();

  const handleSaveDraft = async () => {
    const response = await handleSubmitRecipe('draft', {
      recipeId: isEditMode ? (targetRecipeId ?? recipeId) : null,
    });
    if (response) {
      navigate('/my-recipes');
    }
  };

  const handleFinalSubmit = async () => {
    const response = await handleSubmitRecipe('submit', {
      recipeId: isEditMode ? (targetRecipeId ?? recipeId) : null,
    });
    if (response) {
      navigate('/my-recipes');
    }
  };

  useEffect(() => {
    if (!isEditMode) return;

    let isCancelled = false;

    const loadRecipe = async () => {
      setIsLoadingRecipe(true);
      try {
        const data = await fetchRecipeForEdit(recipeId);
        if (isCancelled) return;
        const mappedRecipe = {
          title: data.title || '',
          preparationTime: data.prepTime ?? '',
          cookingTime: data.cookTime ?? '',
          defaultServings: data.defaultServings || 1,
          declaredDifficulty: data.declaredDifficulty || data.difficulty || 0,
          description: data.description || '',
          photoUrl: data.photoUrl || '',
          statusId: data.statusId || 0,
          tagIds: data.tagIds || [],
          ingredients:
            data.ingredients?.map((ingredient) => ({
              name: ingredient.name || '',
              ingredientId: ingredient.ingredientId ?? null,
              quantity: ingredient.quantity ?? '',
              unit: ingredient.unit || '',
              unitId: ingredient.unitId ?? null,
              categoryId: ingredient.categoryId ?? null,
            })) || [],
          steps:
            data.steps?.map((recipeStep) => ({
              description: recipeStep.description || '',
              photoUrl: recipeStep.photoUrl || '',
            })) || [],
        };
        setTargetRecipeId(data.editRecipeId || data.id || recipeId);
        setRecipe(mappedRecipe);
      } catch (error) {
        toast.error(error.message || 'Impossible de charger la recette à modifier');
        navigate('/my-recipes');
      } finally {
        if (!isCancelled) {
          setIsLoadingRecipe(false);
        }
      }
    };

    loadRecipe();
    return () => {
      isCancelled = true;
    };
  }, [isEditMode, navigate, recipeId, setRecipe]);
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
        return <StepFinal setStep={setStep} onSubmit={handleFinalSubmit} isEditMode={isEditMode} />;
      default:
        return null;
    }
  };

  if (isLoadingRecipe) {
    return (
      <>
        <title>Modifier une recette | Cookly</title>
        <PageHeader
          title="Modifier une recette"
          subtitle="Chargement des données de la recette..."
          actionButton={{
            text: 'Annuler',
            onClick: () => navigate('/my-recipes'),
            variant: 'primary',
          }}
        />
        <section className={styles.createRecipe}>Chargement...</section>
      </>
    );
  }

  return (
    <>
      <title>Création de recette | Cookly</title>
      <meta
        name="description"
        content={
          isEditMode
            ? 'Modifiez votre recette existante.'
            : 'Partagez une nouvelle recette avec la communauté Cookly.'
        }
      />
      {/* TODO : add état avancement */}
      <PageHeader
        title={isEditMode ? 'Modifier une recette' : 'Créer une recette'}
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
            {isEditMode ? 'Enregistrer les modifications (brouillon)' : 'Sauvegarder le brouillon'}
          </Button>
        </div>
      </section>
    </>
  );
};

export default RecipeCreate;
