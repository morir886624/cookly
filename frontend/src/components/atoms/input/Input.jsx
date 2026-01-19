import { Eye, EyeOff, Search } from 'lucide-react';
import { useState } from 'react';
import styles from './Input.module.css';

// TODO: fix undefined issue in filter
/**
 * Input Atom Component
 *
 * Renders a single input or textarea with visual states, password visibility toggle, and optional search icon.
 * Typically used internally by FormGroup (the public API for form fields) or standalone for search inputs.
 *
 * @param {object} props
 *
 * INPUT RENDERING
 * @param {string} [props.type='text'] - HTML input type (text/email/password/textarea/tel/number/etc.)
 * @param {string} props.value - Input value (controlled component)
 * @param {Function} props.onChange - Handler called on value change
 * @param {string} [props.id] - Input ID for accessibility (set by FormGroup)
 * @param {string} [props.placeholder] - Placeholder text
 *
 * STYLING & STATE
 * @param {string} [props.size='medium'] - Field size: 'small' | 'medium' | 'large'
 * @param {string} [props.status='default'] - Visual status: 'default' | 'error' | 'success'
 * @param {boolean} [props.disabled=false] - Disable the input
 *
 * PASSWORD FIELDS ONLY
 * @param {Function} [props.onPasswordToggle] - Called when password visibility toggles
 *
 * SEARCH VARIANT
 * @param {boolean} [props.isFilter=false] - Show search/magnifying glass icon (for search inputs)
 *
 * ACCESSIBILITY
 * Supports any ARIA attributes via props, which are forwarded to the input element
 * (typically aria-invalid, aria-describedby from FormGroup)
 *
 * @returns {JSX.Element} A styled input or textarea element with optional password/search icon
 *
 * @note This is a private component. Use FormGroup for complete form fields with labels and validation.
 */
const Input = ({
  type = 'text',
  size = 'medium',
  disabled = false,
  status = 'default',
  value,
  onChange,
  placeholder,
  id,
  onPasswordToggle,
  isFilter = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isTextarea = type === 'textarea';
  const isPassword = type === 'password';

  const displayType = isPassword && showPassword ? 'text' : type;

  const handleTogglePassword = () => {
    const newState = !showPassword;
    setShowPassword(newState);
    onPasswordToggle?.(newState);
  };
  return (
    <div className={`${styles.inputWrapper} ${styles[size]}`}>
      {isTextarea ? (
        <textarea
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`${styles.input} ${styles[status]}`}
          {...props}
        />
      ) : (
        <>
          <input
            id={id}
            type={displayType}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className={`${styles.input} ${styles[status]}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={handleTogglePassword}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTogglePassword();
                }
              }}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              aria-pressed={showPassword}
              tabIndex={-1}
              disabled={disabled}
            >
              {showPassword ? (
                <EyeOff className={styles.eyeIcon} aria-hidden="true" />
              ) : (
                <Eye className={styles.eyeIcon} aria-hidden="true" />
              )}{' '}
            </button>
          )}
          {isFilter && <Search className={styles.searchIcon} aria-hidden="true" />}
        </>
      )}
    </div>
  );
};

export default Input;
