import { useCallback, useState } from 'react';

/**
 * Custom hook for managing form state, validation, and submission
 *
 * Provides controlled form management with blur-triggered validation and touched state tracking.
 *
 * @param {object} initialValues - Initial form values { fieldName: value }
 * @param {object} validationSchema - Validation rules { fieldName: [validator1, validator2, ...] }
 * @returns {object} Form state and handlers
 *
 * @example
 * const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useFormControlControl(
 *   { email: '', password: '' },
 *   {
 *     email: [required('Email requis'), email()],
 *     password: [required('Mot de passe requis'), minLength(8)]
 *   }
 * );
 *
 * return (
 *   <form onSubmit={handleSubmit(onSubmit)}>
 *     <input value={values.email} onChange={handleChange} onBlur={handleBlur} name="email" />
 *     {touched.email && errors.email && <span>{errors.email}</span>}
 *   </form>
 * );
 */
const useFormControl = (initialValues, validationSchema = {}) => {
  // Initialize values
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isValidating, setIsValidating] = useState(false);

  /**
   * Helper: Validate a single field
   *
   * @param {string} fieldName - Field identifier
   * @param {any} fieldValue - Value to validate
   * @returns {string|null} Error message or null if valid
   */
  const validateField = useCallback(
    (fieldName, fieldValue) => {
      const validators = validationSchema[fieldName];
      if (!validators || validators.length === 0) {
        return null;
      }

      // Run validators in order, return first error found
      for (const validator of validators) {
        const error = validator(fieldValue);
        if (error) {
          return error;
        }
      }
      return null;
    },
    [validationSchema]
  );

  /**
   * Helper: Validate all fields
   *
   * @param {object} formValues - All form values
   * @returns {object} Error object { fieldName: errorMessage }
   */
  const validateAllFields = useCallback(
    (formValues) => {
      const newErrors = {};
      Object.keys(formValues).forEach((fieldName) => {
        const error = validateField(fieldName, formValues[fieldName]);
        newErrors[fieldName] = error;
      });
      return newErrors;
    },
    [validateField]
  );

  /**
   * Handler: Input change (updates value, no validation yet)
   *
   * @param {Event} e - Change event from input element
   */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);
  /**
   * Handler: Field blur (mark touched + validate)
   *
   * @param {Event} e - Blur event from input element
   */
  const handleBlur = useCallback(
    (e) => {
      const { name } = e.target;

      //Mark field as touched
      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      const error = validateField(name, values[name]);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    },
    [values, validateField]
  );

  /**
   * Handler: Form submit (validate all + callback)
   *
   * Returns a submit handler that can be attached to form onSubmit
   *
   * @param {Function} onSubmit - Callback to invoke if form is valid
   * @returns {Function} Submit handler
   */
  const handleSubmit = useCallback(
    (onSubmit) => {
      return (e) => {
        e.preventDefault();
        setIsValidating(true);

        // Mark all the fields as touched
        const allTouched = Object.keys(values).reduce((acc, fieldName) => {
          acc[fieldName] = true;
          return acc;
        }, {});
        setTouched(allTouched);

        const newErrors = validateAllFields(values);
        setErrors(newErrors);
        const hasErrors = Object.values(newErrors).some((error) => error !== null);

        setIsValidating(false);

        // If errors, focus first fields
        if (hasErrors) {
          const firstErrorField = Object.keys(newErrors).find(
            (fieldName) => newErrors[fieldName] !== null
          );
          if (firstErrorField) {
            document.getElementById(firstErrorField)?.focus();
          }
          return;
        }

        onSubmit(values);
      };
    },
    [values, validateAllFields]
  );

  /**
   * Utility: Reset form to initial state
   */
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  /**
   * Utility: Set a single field value manually
   *
   * @param {string} fieldName - Field identifier
   * @param {any} fieldValue - Value to set
   */
  const setFieldValue = useCallback((fieldName, fieldValue) => {
    setValues((prev) => ({
      ...prev,
      [fieldName]: fieldValue,
    }));
  }, []);

  /**
   * Utility: Set a field error manually (e.g., from server response)
   *
   * @param {string} fieldName - Field identifier
   * @param {string} errorMessage - Error message to display
   */
  const setFieldError = useCallback((fieldName, errorMessage) => {
    setErrors((prev) => ({
      ...prev,
      [fieldName]: errorMessage,
    }));
  }, []);

  /**
   * Compute: Check if form is dirty (changed from initial)
   */
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  const dirtyFields = Object.keys(values).reduce((acc, fieldName) => {
    acc[fieldName] = values[fieldName] !== initialValues[fieldName];
    return acc;
  }, {});

  return {
    values,
    errors,
    touched,
    isDirty,
    dirtyFields,
    isValidating,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFieldValue,
    setFieldError,
  };
};

export default useFormControl;
