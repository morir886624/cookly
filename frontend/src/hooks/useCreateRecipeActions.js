import { submitRecipe } from '@/services/api';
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

  const handleSubmitRecipe = (context) => {
    if (import.meta.env.DEV) console.warn('Submitting recipe with context : ', recipe, context);
    switch (context) {
      case 'submit':
        submitRecipe({ ...recipe, statusId: 2 }) // 2 = pending
          .then((response) => {
            toast.success(response.message);
            resetRecipe();
          })
          .catch((error) => {
            toast.error(error.message || 'Erreur lors de la soumission de la recette');
            console.error('Error submitting recipe:', error);
          });
        break;
      case 'draft':
        submitRecipe({ ...recipe, statusId: 1 }) // 1 = draft
          .then((response) => {
            toast.success(response.message);
            resetRecipe();
          })
          .catch((error) => {
            toast.error(error.message || 'Erreur lors de la soumission de la recette');
            console.error('Error submitting recipe:', error);
          });
        break;
      default:
        console.warn(`Context ${context} not implemented`);
        break;
    }
  };

  return {
    handleCreateRecipeActions,
    handleSubmitRecipe,
  };
};

export default useCreateRecipeActions;
