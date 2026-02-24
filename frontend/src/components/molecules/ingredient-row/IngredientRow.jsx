// components/IngredientRow.jsx
import InputSelect from '@/components/atoms/input-select/InputSelect';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import ActionsPopover from '@/components/molecules/actions-popover/ActionsPopover';
import styles from './RecipeCreate.module.css';
import { CREATE_RECIPE_ACTION } from '@/utils/actionsConfig';

const IngredientRow = ({ ingredient, index, ingredientsList, setFormData, onAction }) => {
  // TODO : éviter les duoblons
  const selectedIngredient = ingredientsList.find((i) => i.name === ingredient.name);

  const unitOptions = selectedIngredient ? selectedIngredient.units.map((u) => u.label) : [];

  return (
    <div className={styles.ingredient}>
      {/* Ingrédient */}
      <div className={styles.selectWrapper}>
        <label className={styles.formLabel}>
          Ingrédient<span>*</span>
        </label>

        <InputSelect
          value={ingredient.name}
          options={ingredientsList.map((i) => i.name)}
          onChange={(value) => {
            const selected = ingredientsList.find((i) => i.name === value);

            setFormData((prev) => {
              const newIngredients = [...prev.ingredients];
              newIngredients[index] = {
                ...newIngredients[index],
                name: value,
                unit: '',
                categoryId: selected?.categoryId ?? null,
              };
              return { ...prev, ingredients: newIngredients };
            });
          }}
          placeholder="Liste"
          size="medium"
        />
      </div>

      {/* Quantité */}
      <FormGroup
        id={`quantity-${index}`}
        label="Poids"
        type="number"
        placeholder="200"
        value={ingredient.quantity}
        onChange={(e) => {
          const value = Number(e.target.value);

          setFormData((prev) => {
            const newIngredients = [...prev.ingredients];
            newIngredients[index] = {
              ...newIngredients[index],
              quantity: value,
            };
            return { ...prev, ingredients: newIngredients };
          });
        }}
      />

      {/* Unité */}
      <div className={styles.selectWrapper}>
        <label className={styles.formLabel}>
          Unité<span>*</span>
        </label>

        <InputSelect
          value={ingredient.unit}
          options={unitOptions}
          onChange={(value) => {
            setFormData((prev) => {
              const newIngredients = [...prev.ingredients];
              newIngredients[index] = {
                ...newIngredients[index],
                unit: value,
              };
              return { ...prev, ingredients: newIngredients };
            });
          }}
          placeholder="g"
          size="medium"
        />
      </div>

      <ActionsPopover actions={CREATE_RECIPE_ACTION} entityId={index} onAction={onAction} />
    </div>
  );
};

export default IngredientRow;
