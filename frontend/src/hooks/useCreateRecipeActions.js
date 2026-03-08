import { submitRecipe, updateRecipe } from '@/services/api';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import { toast } from 'react-toastify';

const useCreateRecipeActions = () => {
  const { recipe, swapIngredients, removeIngredient, swapSteps, removeStep, resetRecipe } =
    useCreateRecipeStore();

  const handleCreateRecipeActions = (context, actionLabel, elementId) => {
    switch (context) {
      case 'ingredients':
        switch (actionLabel) {
          case 'Monter':
            swapIngredients(elementId, elementId - 1);
            // if (import.meta.env.DEV) console.warn('Monter ingredient ' + elementId);
            break;
          case 'Descendre':
            swapIngredients(elementId, elementId + 1);
            // if (import.meta.env.DEV) console.warn('Descendre ingredient ' + elementId);
            break;
          case 'Supprimer':
            removeIngredient(elementId);
            // if (import.meta.env.DEV) console.warn('Supprimer ingredient ' + elementId);
            break;
          default:
            console.warn(`Action ${actionLabel} not implemented`);
            break;
        }
        break;
      case 'steps':
        switch (actionLabel) {
          case 'Monter':
            swapSteps(elementId, elementId - 1);
            // if (import.meta.env.DEV) console.warn('Monter étape ' + elementId);
            break;
          case 'Descendre':
            swapSteps(elementId, elementId + 1);
            // if (import.meta.env.DEV) console.warn('Descendre étape ' + elementId);
            break;
          case 'Supprimer':
            removeStep(elementId);
            // if (import.meta.env.DEV) console.warn('Supprimer étape ' + elementId);
            break;
          default:
            console.warn(`Action ${actionLabel} not implemented`);
            break;
        }
        break;
      default:
        console.warn(`Context ${context} not implemented`);
        break;
    }
  };

  const handleSubmitRecipe = async (context, options = {}) => {
    const { recipeId } = options;
    if (import.meta.env.DEV) console.warn('Submitting recipe with context : ', recipe, context);
    let statusId;
    switch (context) {
      case 'submit':
        statusId = 2; // pending
        break;
      case 'draft':
        statusId = 1; // draft
        break;
      default:
        console.warn(`Context ${context} not implemented`);
        return null;
    }

    try {
      const payload = { ...recipe, statusId };
      const response = recipeId
        ? await updateRecipe(recipeId, payload)
        : await submitRecipe(payload);
      toast.success(response.message);
      resetRecipe();
      return response;
    } catch (error) {
      toast.error(error.message || 'Erreur lors de la soumission de la recette');
      console.error('Error submitting recipe:', error);
      return null;
    }
  };

  return {
    handleCreateRecipeActions,
    handleSubmitRecipe,
  };
};

export default useCreateRecipeActions;
