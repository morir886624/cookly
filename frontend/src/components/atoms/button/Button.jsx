import styles from './Button.module.css';

/**
 * Reusable button component with customizable variant and size options
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Button content/text
 * @param {string} [props.variant='primary'] - Button style variant
 * @param {string} [props.size='medium'] - Button size
 * @param {boolean} [props.disabled=false] - Whether button is disabled
 * @param {function} [props.onClick] - Click handler function
 * @param {string} [props.type='button'] - HTML button type ('button', 'submit', 'reset')
 * @param {string} [props.className] - Additional CSS classes to apply
 *
 * @returns {JSX.Element} Rendered button element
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
