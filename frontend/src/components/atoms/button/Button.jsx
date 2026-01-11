import styles from './Button.module.css';

/**
 * Composant Button
 * @param {string} variant - 'primary' | 'secondary' | 'ghost' | 'logout'
 * @param {string} size - 'small' | 'medium' | 'large'
 * @param {boolean} disabled
 * @param {boolean} loading
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  onClick,
  type = 'button',
  className,
  ...props
}) => {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]} ${styles[size]} ${className || ''}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
