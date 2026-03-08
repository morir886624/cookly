import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './RecipeCreate.module.css';
import Button from '@/components/atoms/button/Button';
import useCreateRecipeActions from '@/hooks/useCreateRecipeActions';
import ActionsPopover from '@/components/molecules/actions-popover/ActionsPopover';
import { CREATE_RECIPE_ACTION } from '@/utils/actionsConfig';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import { useEffect, useState } from 'react';
import useFormControl from '@/hooks/useFormControl';
import FormError from '@/components/atoms/form-error/FormError';

/**
 * Step 3 — preparation steps management for recipe creation
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @returns {JSX.Element}
 */
const StepPreparation = ({ setStep }) => {
  const { recipe, addStep, updateStep, setRecipeField } = useCreateRecipeStore();
  const { handleCreateRecipeActions } = useCreateRecipeActions(recipe);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isStepEmpty = (step) => !step?.description?.trim?.();

  const validationSchema = {
    steps: [
      (value) => {
        const hasAtLeastOneStepFilled =
          Array.isArray(value) && value.some((step) => step?.description?.trim()?.length > 0);
        return hasAtLeastOneStepFilled ? null : 'Veuillez renseigner au moins une étape';
      },
      (value) => {
        const hasTooLongStep =
          Array.isArray(value) && value.some((step) => (step?.description?.length ?? 0) > 500);
        return hasTooLongStep ? 'Une étape ne peut pas dépasser 500 caractères' : null;
      },
    ],
  };

  const { values, errors, touched, setFieldValue, handleSubmit } = useFormControl(
    {
      steps: recipe.steps || [],
    },
    validationSchema
  );

  useEffect(() => {
    setFieldValue('steps', recipe.steps || []);
  }, [recipe.steps, setFieldValue]);

  const handleStep3Submit = async () => {
    setIsSubmitting(true);
    try {
      const cleanedSteps = (values.steps || []).filter((step) => !isStepEmpty(step));
      setRecipeField('steps', cleanedSteps);
      setFieldValue('steps', cleanedSteps);
      if (setStep) {
        setStep(4);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleStep3Submit)}>
      {values.steps.map((step, index) => (
        <div className={styles.row} key={index}>
          <div className={styles.stepDescription}>
            <FormGroup
              id={`step-${index}`}
              label={`Étape ${index + 1}`}
              required={true}
              type="textarea"
              size="medium"
              placeholder="Décrivez cette étape de la recette"
              value={step.description}
              onChange={(e) => {
                const description = e.target.value;
                updateStep(index, { description });
                const updatedSteps = [...(values.steps || [])];
                updatedSteps[index] = {
                  ...updatedSteps[index],
                  description,
                };
                setFieldValue('steps', updatedSteps);
              }}
            />
          </div>
          <ActionsPopover
            actions={CREATE_RECIPE_ACTION}
            entityId={index}
            onAction={(actionLabel, elementId) =>
              handleCreateRecipeActions('steps', actionLabel, elementId)
            }
          />
        </div>
      ))}
      <div className={styles.addButtonWrapper}>
        <Button type="button" onClick={() => addStep()}>
          Ajouter une étape
        </Button>
      </div>
      {touched.steps && errors.steps && <FormError message={errors.steps} />}
      <div className={styles.btnPrecedentSuivant}>
        <Button type="button" disabled={!setStep} onClick={() => setStep?.(2)}>
          Précédent
        </Button>
        <Button variant="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Envoi...' : 'Suivant'}
        </Button>
      </div>
    </form>
  );
};

export default StepPreparation;
