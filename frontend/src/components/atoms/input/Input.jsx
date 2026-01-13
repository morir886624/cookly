import { Eye } from 'lucide-react';
import { useState } from 'react';
import styles from './Input.module.css';

/**
 * Composant Input
 * @param {string} label - Label du champ de saisie
 * @param {boolean} required - Indique si le champ est requis
 * @param {string} type - Type du champ de saisie (text/password/email/etc...)
 * @param {string} variant - Style du champ de saisie (default/error)
 * @param {string} size - Taille du champ de saisie (small/medium/large)
 * @param {boolean} disabled - Indique si le champ est désactivé
 * @param {string} value - Valeur du champ de saisie
 * @param {function} onChange - Fonction appelée lors du changement de valeur
 * @param {string} placeholder - Texte d’indication du champ de saisie
 * @param {string} className - Classe CSS supplémentaire pour le conteneur
 */

const Input = ({
  label,
  required = false,
  type = 'text',
  variant = 'default',
  size = 'medium',
  disabled = false,
  value,
  onChange,
  placeholder,
  className,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={`${styles.container} ${className || ''}`}>
      {label && (
        <label className={`${styles.label} ${variant === 'error' ? styles.error : ''}`}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      <div className={`${styles.wrapper} ${styles[size]}`}>
        <input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            ${styles.input}
            ${variant === 'error' ? styles.error : ''}
            ${disabled ? styles.disabled : ''}
          `}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            title="Afficher/Masquer le mot de passe"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            disabled={disabled}
          >
            <Eye className={showPassword ? styles.eyeActive : styles.eye} />
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;