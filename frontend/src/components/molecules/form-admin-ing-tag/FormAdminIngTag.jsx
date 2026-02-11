import { forwardRef, useEffect, useState } from 'react';
import styles from './FormAdminIngTag.module.css';
import useFormControl from '@/hooks/useFormControl';
import FormGroup from '../form-group/FormGroup';
import InputSelect from '@/components/atoms/input-select/InputSelect';
import Button from '@/components/atoms/button/Button';
import { required, maxLength } from '@/utils/validators';

const TAG_INITIAL = { label: '' };
const TAG_VALIDATORS = {
  label: [required('Le label est obligatoire'), maxLength(50, 'Maximum 50 caractères')],
};
const INGREDIENT_INITIAL = { name: '' };
const INGREDIENT_VALIDATORS = {
  name: [required('Le nom est obligatoire'), maxLength(50, 'Maximum 50 caractères')],
};

const FormAdminIngTag = forwardRef(function FormAdminIngEntity(
  { type, mode, entity, categories = [], units = [], onSubmit, onClose },
  ref
) {
  // Form validation for text fields
  const { values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldValue, reset } =
    useFormControl(
      type === 'tag' ? TAG_INITIAL : INGREDIENT_INITIAL,
      type === 'tag' ? TAG_VALIDATORS : INGREDIENT_VALIDATORS
    );

  // Separate state for ingredient-specific fields (not simple text inputs)
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedUnitIds, setSelectedUnitIds] = useState([]);

  // Pre-populate form when editing
  useEffect(() => {
    if (mode === 'edit' && entity) {
      if (type === 'tag') {
        setFieldValue('label', entity.label);
      } else {
        setFieldValue('name', entity.name);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedCategoryId(entity.categoryId);
        setSelectedUnitIds(entity?.units?.map((u) => u.id));
      }
    } else {
      reset();
      setSelectedCategoryId(null);
      setSelectedUnitIds([]);
    }
  }, [mode, entity, type]);

  // Toggle a unit ID in the selectedUnitIds array
  // eslint-disable-next-line jsdoc/require-jsdoc
  const toggleUnit = (unitId) => {
    setSelectedUnitIds((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleBackdropClick = (e) => {
    if (e.target === ref?.current && e.button === 0) {
      handleCancel();
    }
  };

  const handleCancel = () => {
    ref?.current?.close();
    onClose();
  };

  const title =
    mode === 'create'
      ? `Ajouter un ${type === 'tag' ? 'tag' : 'ingrédient'}`
      : `Modifier ${type === 'tag' ? 'le tag' : "l'ingrédient"}`;

  return (
    <div className={styles.formAdminIngTag}>
      <dialog ref={ref} onMouseDown={handleBackdropClick}>
        <form
          onSubmit={handleSubmit(() => {
            if (type === 'tag') {
              onSubmit({ label: values.label });
            } else {
              onSubmit({
                name: values.name,
                categoryId: selectedCategoryId,
                unitIds: selectedUnitIds,
              });
            }
          })}
        >
          <h3>{title}</h3>

          {/* Tag: just label field */}
          {type === 'tag' && (
            <FormGroup
              id="label"
              label="Label"
              required
              value={values.label}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.label && errors.label}
              placeholder="Ex: Végétarien"
            />
          )}

          {/* Ingredient: name + category + units */}
          {type === 'ingredient' && (
            <>
              <FormGroup
                id="name"
                label="Nom"
                required
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.name && errors.name}
                placeholder="Ex: Tomate"
              />

              <div className={styles.field}>
                <label>Catégorie *</label>
                <InputSelect
                  value={categories.find((c) => c.id === selectedCategoryId)?.label}
                  onChange={(selectedLabel) => {
                    const cat = categories.find((c) => c.label === selectedLabel);
                    setSelectedCategoryId(cat?.id);
                  }}
                  options={categories.map((c) => c.label)}
                  placeholder="Choisir une catégorie"
                  size="medium"
                />
              </div>

              <div className={styles.field}>
                <label>Unités *</label>
                <div className={styles.unitsGrid}>
                  {units.map((unit) => (
                    <label key={unit.id} className={styles.unitCheckbox}>
                      <input
                        type="checkbox"
                        checked={selectedUnitIds.includes(unit.id)}
                        onChange={() => toggleUnit(unit.id)}
                      />
                      {unit.label}
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className={styles.buttonWrapper}>
            <Button variant="secondary" type="button" onClick={handleCancel}>
              Annuler
            </Button>
            <Button variant="primary" type="submit">
              {mode === 'create' ? 'Créer' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
});

export default FormAdminIngTag;
