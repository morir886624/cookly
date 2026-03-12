import Button from '@/components/atoms/button/Button';
import styles from './RecipeCreate.module.css';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import { useEffect, useState } from 'react';
import ActionsPopover from '@/components/molecules/actions-popover/ActionsPopover';
import { CREATE_RECIPE_ACTION } from '@/utils/actionsConfig';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';
import useFormControl from '@/hooks/useFormControl';
import FormError from '@/components/atoms/form-error/FormError';
//import IngredientRow from '@/components/molecules/ingredient-row/IngredientRow';

/**
 * Step 2 — ingredient management for recipe creation
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @returns {JSX.Element}
 */
const StepIngredients = ({ setStep }) => {
  const isIngredientEmpty = (ingredient) => {
    const nameEmpty = !ingredient?.name?.trim?.();
    const quantityEmpty =
      ingredient?.quantity === '' ||
      ingredient?.quantity === null ||
      ingredient?.quantity === undefined;
    const unitEmpty = !ingredient?.unit;
    return nameEmpty && quantityEmpty && unitEmpty;
  };

  // données a récupérer ingrédients, unités
  const {
    recipe,
    AllIngredientsUnits,
    fetchIngredients,
    loading,
    error,
    addIngredient,
    updateIngredient,
    setRecipeField,
  } = useCreateRecipeStore();
  const { handleCreateRecipeActions } = useCreateRecipeActions();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validationSchema = {
    ingredients: [
      (value) => {
        if (!Array.isArray(value) || value.length === 0) {
          return 'Au moins un ingrédient est requis';
        }
        const filledIngredients = value.filter((ingredient) => !isIngredientEmpty(ingredient));
        if (filledIngredients.length === 0) {
          return 'Au moins un ingrédient est requis';
        }
        const hasInvalidIngredient = filledIngredients.some(
          (ingredient) => !ingredient?.name || !ingredient?.quantity || !ingredient?.unit
        );
        return hasInvalidIngredient
          ? 'Veuillez renseigner ingrédient, quantité et unité pour chaque ligne'
          : null;
      },
    ],
  };

  const { values, errors, touched, setFieldValue, handleSubmit } = useFormControl(
    {
      ingredients: recipe.ingredients || [],
    },
    validationSchema
  );

  if (import.meta.env.DEV) console.warn('recipe ingredients : ', recipe.ingredients);
  useEffect(() => {
    fetchIngredients();
  }, [fetchIngredients]);

  useEffect(() => {
    setFieldValue('ingredients', recipe.ingredients || []);
  }, [recipe.ingredients, setFieldValue]);

  const handleStep2Submit = async () => {
    setIsSubmitting(true);
    try {
      const cleanedIngredients = (values.ingredients || []).filter(
        (ingredient) => !isIngredientEmpty(ingredient)
      );
      setRecipeField('ingredients', cleanedIngredients);
      setFieldValue('ingredients', cleanedIngredients);
      if (setStep) {
        setStep(3);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>Erreur : {error}</p>;

  return (
    <form onSubmit={handleSubmit(handleStep2Submit)}>
      {/* {ingredients} */}
      {values.ingredients?.map((ingredient, index) => {
        // TODO : éviter les doublons
        const selectedIngredient = AllIngredientsUnits.find((i) => i.name === ingredient.name);
        const unitOptions = selectedIngredient ? selectedIngredient.units.map((u) => u.label) : [];
        return (
          <div className={styles.row} key={index}>
            <div className={styles.ingredientName}>
              <label className={styles.formLabel}>
                Ingrédient<span>*</span>
              </label>
              <InputSelect
                value={ingredient.name}
                options={AllIngredientsUnits.map((i) => i.name)}
                onChange={(value) => {
                  const selected = AllIngredientsUnits.find((i) => i.name === value);
                  const newIngredient = {
                    name: value,
                    ingredientId: selected?.id || null,
                    unit: '',
                    unitId: null,
                    categoryId: selected?.categoryId || null,
                  };
                  updateIngredient(index, newIngredient);
                  const updatedIngredients = [...(values.ingredients || [])];
                  updatedIngredients[index] = {
                    ...updatedIngredients[index],
                    ...newIngredient,
                  };
                  setFieldValue('ingredients', updatedIngredients);
                }}
                placeholder="Liste"
                size="inline"
                searchable
              />
            </div>
            <div className={styles.ingredientQuantity}>
              <FormGroup
                id={`quantity-${index}`}
                label="Poids"
                type="number"
                size="inline"
                placeholder="200"
                value={ingredient.quantity}
                onChange={(e) => {
                  const value = e.target.value === '' ? '' : Number(e.target.value);
                  const newIngredient = {
                    ...ingredient,
                    quantity: value,
                  };
                  updateIngredient(index, newIngredient);
                  const updatedIngredients = [...(values.ingredients || [])];
                  updatedIngredients[index] = {
                    ...updatedIngredients[index],
                    ...newIngredient,
                  };
                  setFieldValue('ingredients', updatedIngredients);
                }}
              />
            </div>
            {selectedIngredient && (
              <div className={styles.ingredientUnit}>
                <label className={styles.formLabel}>
                  Unité<span>*</span>
                </label>
                <InputSelect
                  value={ingredient.unit}
                  options={unitOptions}
                  onChange={(value) => {
                    const newUnit = selectedIngredient.units.find((u) => u.label === value);
                    const newIngredient = {
                      ...ingredient,
                      unit: value,
                      unitId: newUnit?.id,
                    };
                    updateIngredient(index, newIngredient);
                    const updatedIngredients = [...(values.ingredients || [])];
                    updatedIngredients[index] = {
                      ...updatedIngredients[index],
                      ...newIngredient,
                    };
                    setFieldValue('ingredients', updatedIngredients);
                  }}
                  placeholder={unitOptions[0]}
                  size="inline"
                />
              </div>
            )}
            <ActionsPopover
              actions={CREATE_RECIPE_ACTION}
              entityId={index}
              onAction={(actionLabel, elementId) =>
                handleCreateRecipeActions('ingredients', actionLabel, elementId)
              }
            />
          </div>
        );
      })}
      {touched.ingredients && errors.ingredients && <FormError message={errors.ingredients} />}
      <div className={styles.addButtonWrapper}>
        <Button type="button" onClick={() => addIngredient()}>
          Ajouter un ingrédient
        </Button>
      </div>
      <div className={styles.btnPrecedentSuivant}>
        <Button type="button" disabled={!setStep} onClick={() => setStep?.(1)}>
          Précédent
        </Button>

        <Button variant="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Envoi...' : 'Suivant'}
        </Button>
      </div>
    </form>
  );
};

export default StepIngredients;
