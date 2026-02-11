import Input from '@/components/atoms/input/Input';
import styles from './FormGroup.module.css';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';
import { NavLink } from 'react-router-dom';

/**
 * FormGroup Organism Component
 *
 * Complete form field wrapper managing label, validation, messages, and input.
 * Input is an internal implementation detail - you only interact with FormGroup.
 *
 * @param {object} props
 *
 * STRUCTURE & IDENTIFICATION (Required)
 * @param {string} props.id - Unique field identifier for accessibility linking
 * @param {string} props.label - Label text displayed above input
 * @param {boolean} [props.required=false] - Show red asterisk on label
 *
 * INPUT BEHAVIOR (Required for controlled input)
 * @param {string} props.value - Current input value (controlled component)
 * @param {Function} props.onChange - Handler called when value changes
 * @param {string} [props.type='text'] - HTML input type (text/email/password/textarea/etc.)
 * @param {string} [props.size='medium'] - Field size: 'small' | 'medium' | 'large'
 * @param {string} [props.placeholder] - Placeholder text
 * @param {boolean} [props.disabled=false] - Disable the field
 *
 * VALIDATION & MESSAGES (Optional)
 * @param {string} [props.error] - Error message (shows in red, sets aria-invalid)
 * @param {string} [props.success] - Success message (shows in green, hidden if error)
 * @param {string} [props.helper] - Helper text (always visible if provided, gray)
 *
 * PASSWORD FIELDS ONLY
 * @param {boolean} [props.showPasswordReset=false] - Show "Mot de passe oublié ?" link
 * @param {Function} [props.onPasswordReset] - Called when reset link clicked (parent handles navigation)
 *
 * @returns {JSX.Element} Fully accessible form field
 *
 * @example
 * <FormGroup
 *   id="email"
 *   label="Email"
 *   type="email"
 *   value={email}
 *   onChange={setEmail}
 *   error={errors.email}
 *   helper="We'll never share your email"
 * />
 */
const FormGroup = ({
  id,
  label,
  required = false,

  type = 'text',
  size = 'medium',
  disabled = false,
  value,
  onChange,
  placeholder,

  error,
  success,
  helper,

  showPasswordReset = false,
  ...props
}) => {
  const errorId = `${id}-error`;
  const successId = `${id}-success`;
  const helperId = `${id}-helper`;

  const hasError = !!error;
  const hasSuccess = !!success && !hasError;
  const hasHelper = !!helper;

  const status = hasError ? 'error' : hasSuccess ? 'success' : 'default';

  const ariaInvalid = hasError;

  const ariaDescribedBy =
    [hasError && errorId, hasSuccess && successId, hasHelper && helperId]
      // Remove false
      .filter(Boolean)
      //joins errors and helper if needed
      .join(' ') || undefined;

  return (
    <div className={`${styles.formGroup} ${styles[size]}`}>
      {/* Label */}
      {label && (
        <label htmlFor={id}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      {/* Input */}
      <Input
        id={id}
        name={id}
        type={type}
        size={size}
        status={status}
        disabled={disabled}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        {...props}
      />

      <div className={styles.messageWrapper}>
        {/* Status messages */}
        {hasError && (
          <div id={errorId} className={styles.message} role="alert">
            <AlertCircle className={styles.errorIcon} />
            <p className={styles.messageError}>{error}</p>
          </div>
        )}
        {hasSuccess && (
          <div id={successId} className={`${styles.message} ${styles.messageSuccess}`}>
            <CheckCircle className={styles.successIcon} />
            <p className={styles.messageSuccess}>{success}</p>
          </div>
        )}
        {hasHelper && (
          <div id={helperId} className={`${styles.message}`}>
            <Info className={styles.helperIcon} />
            <p>{helper}</p>
          </div>
        )}
        {/* Password reset */}
        {type === 'password' && showPasswordReset && (
          <NavLink to="/forgot-password" className={styles.passwordResetLink}>
            Mot de passe oublié ?
          </NavLink>
        )}
      </div>

      {/* Helper */}
    </div>
  );
};

export default FormGroup;
