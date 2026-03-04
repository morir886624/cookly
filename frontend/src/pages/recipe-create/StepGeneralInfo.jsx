import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './RecipeCreate.module.css';
import { useRecipeStore } from '@/stores/recipeStore';
import { useEffect, useState } from 'react';
import Tag from '@/components/atoms/tag/Tag';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';

import useFormControl from '@/hooks/useFormControl';
import { minLength, required, maxLength } from '@/utils/validators';
import Button from '@/components/atoms/button/Button';
import FormError from '@/components/atoms/form-error/FormError';
import InputPhoto from '@/components/atoms/input-photo/InputPhoto';
import { uploadRecipePhoto } from '@/services/api';

/**
 * Step 1 — general recipe info: title, description, photo, tags, time, portions, difficulty
 *
 * @param {object} props
 * @param {function} props.setStep - Navigate to a different step
 * @returns {JSX.Element}
 * @todo validation des champs, gestion des erreurs, upload de photo
 */
const StepGeneralInfo = ({ setStep }) => {
  const { recipe, setRecipeFields, addTag, removeTag } = useCreateRecipeStore();
  const { fetchTags, tags } = useRecipeStore();
  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  // useFormControl
  const validationSchema = {
    title: [required('Titre requis')],
    description: [maxLength(2000, '2000 caractères maximum')],
    photoUrl: [],
    tagIds: [(value) => (!Array.isArray(value) || value.length < 1 ? 'Au moins un tag est requis' : null)],
    preparationTime: [required('Temps de préparation requis')], // TODO : nombre positif uniquement
    cookingTime: [required('Temps de cuisson requis')],
    defaultServings: [required('Portions par défaut requis')],
    declaredDifficulty: [required('Difficulté requis')],
  };
  const { values, errors, touched, handleChange, setFieldValue, handleBlur, handleSubmit } =
    useFormControl(
      {
        title: recipe.title || '',
        description: recipe.description || '',
        photoUrl: recipe.photoUrl || '',
        tagIds: recipe.tagIds || [],
        preparationTime: recipe.preparationTime || '',
        cookingTime: recipe.cookingTime || '',
        defaultServings: recipe.defaultServings || 1,
        declaredDifficulty: recipe.declaredDifficulty || 0,
      },
      validationSchema
    );

  useEffect(() => {
    setFieldValue('tagIds', recipe.tagIds || []);
  }, [recipe.tagIds, setFieldValue]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);

  const handleTagClick = (tagId) => {
    const currentTagIds = values.tagIds || [];
    const updatedTagIds = currentTagIds.includes(tagId)
      ? currentTagIds.filter((id) => id !== tagId)
      : [...currentTagIds, tagId];

    setFieldValue('tagIds', updatedTagIds);

    if (recipe.tagIds.includes(tagId)) {
      removeTag(tagId);
    } else {
      addTag(tagId);
    }
  };

  // Portions
  const handleIncrement = () => {
    if (values.defaultServings < 999) {
      setFieldValue('defaultServings', values.defaultServings + 1);
    }
  };
  const handleDecrement = () => {
    if (values.defaultServings > 1) {
      setFieldValue('defaultServings', values.defaultServings - 1);
    }
  };

  // sumit step 1
  const handleStep1Submit = async (formValues) => {
    setIsSubmitting(true);
    try {
      let photoUrl = recipe.photoUrl || '';
      if (photoFile) {
        const result = await uploadRecipePhoto(photoFile);
        if (!result) return;
        photoUrl = result.photoUrl;
      }
      setRecipeFields({ ...formValues, photoUrl });
      if (import.meta.env.DEV) console.warn('Step 1 validé :', formValues);
      if (import.meta.env.DEV) console.warn(recipe);
      setStep(2);
    } catch (error) {
      // Error handling is done in the store (toast notifications)
      console.error('Error Step 1 Recipe:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <form onSubmit={handleSubmit(handleStep1Submit)}>
      <FormGroup
        id="title"
        type="text"
        label="Titre"
        required={true}
        value={values.title}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="Titre de votre recette"
        error={touched.title && errors.title ? errors.title : undefined}
      />
      <FormGroup
        id="description"
        label="Description"
        type="textarea"
        placeholder="Veuillez saisir la description de votre plat"
        value={values.description}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      <div className={styles.photoWrapper}>
        <label htmlFor="" className={styles.fieldLabel}>
          Photo
        </label>
        <InputPhoto
          id="photoUrl"
          onChange={(file) => setPhotoFile(file)}
          initialUrl={recipe.photoUrl || null}
          maxSize={5 * 1024 * 1024}
          helper="Formats acceptés : JPG, PNG, WEBP. Taille maximale : 5 Mo"
        />
      </div>

      {/* Liste des Tags */}
      <div className={styles.tags}>
        <label className={styles.fieldLabel}>
          Tags (au moins 1)<span className={styles.required}>*</span>
        </label>
        <div className={styles.tagsWrapper}>
          {tags.map((tag) => {
            return (
              <Tag
                key={tag.id}
                label={tag.label}
                isActive={values.tagIds.includes(tag.id)}
                onClick={() => handleTagClick(tag.id)}
                type="button"
              />
            );
          })}
        </div>
      </div>
      {touched.tagIds && errors.tagIds && <FormError message={errors.tagIds} />}

      <FormGroup
        id="preparationTime"
        label="Temps de préparation (minutes)"
        required={true}
        type="number"
        placeholder="30"
        value={values.preparationTime}
        onChange={handleChange}
        onBlur={handleBlur}
        error={
          touched.preparationTime && errors.preparationTime ? errors.preparationTime : undefined
        }
      />
      <FormGroup
        id="cookingTime"
        label="Temps de cuisson (minutes)"
        required={true}
        type="number"
        placeholder="90"
        value={values.cookingTime}
        onChange={handleChange}
        onBlur={handleBlur}
        error={touched.cookingTime && errors.cookingTime ? errors.cookingTime : undefined}
      />
      {/* portions */}
      <div className={styles.portionsWrapper}>
        <label className={styles.fieldLabel}>
          Nombre de portions<span className={styles.required}>*</span>
        </label>
        <PortionsCounter
          portions={values.defaultServings}
          onDecrement={handleDecrement}
          onIncrement={handleIncrement}
        />
        {touched.defaultServings && errors.defaultServings && (
          <FormError message={errors.defaultServings} />
        )}
      </div>
      {/* Difficulté (hat) */}
      <div className={styles.hatsWrapper}>
        <label className={styles.fieldLabel}>
          Difficulté<span className={styles.required}>*</span>
        </label>
        <DifficultyHats
          difficulty={values.declaredDifficulty}
          onChange={(index) => setFieldValue('declaredDifficulty', index)}
        />
        {touched.declaredDifficulty && errors.declaredDifficulty && (
          <FormError message={errors.declaredDifficulty} />
        )}
      </div>

      <div className={styles.btnPrecedentSuivant}>
        <Button type="button" disabled={true}>
          Précédent
        </Button>
        <Button variant="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Envoi...' : 'Suivant'}
        </Button>
      </div>
    </form>
  );
};

export default StepGeneralInfo;
