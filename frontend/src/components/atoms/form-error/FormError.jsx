import { AlertCircle } from 'lucide-react';
import styles from './FormError.module.css';
/**
 * 
 * @param {string} message d'erreur 
 * @returns 
 */
const FormError = ({ message }) => {
  if (!message) return null;

  return (
    <div className={styles.container} role="alert">
      <AlertCircle className={styles.icon} />
      <p className={styles.text}>{message}</p>
    </div>
  );
};

export default FormError;
