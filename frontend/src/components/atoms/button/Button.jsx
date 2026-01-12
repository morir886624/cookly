import styles from './Button.module.css';

  /**
   * Badge Component
   * Displays a badge with icon to indicate recipe status
   * 
   * @param {boolean} isOfficial - If true, displays "Official" badge
   * @param {boolean} isApproved - If true, displays "Approved" badge
   * @returns {JSX.Element|null} Badge with icon or null if no status
   * 
   * @example
   * <Badge isOfficial={true} isApproved={false} />
   * <Badge isOfficial={false} isApproved={true} />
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
