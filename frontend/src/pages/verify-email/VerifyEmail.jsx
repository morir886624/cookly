import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '@/components/atoms/button/Button';
import { verifyEmailToken } from '@/services/api';
import styles from './VerifyEmail.module.css';

/**
 * Email verification page.
 * User comes here after clicking the confirmation link in their verification email
 * Backend handles ALL the verification logic
 *
 * @returns {JSX.element}
 */
const VerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const token = searchParams.get('token');
  const email = searchParams.get('email');

  // Verify email on component mount
  useEffect(() => {
    if (token && !isLoading) {
      verifyEmail();
    }
  }, [token]);

  const verifyEmail = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await verifyEmailToken(token);
      setIsSuccess(true);
      toast.success('Email vérifié avec succès! Veuillez vous connecter.');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.verifyEmail}>
      <div className={styles.container}>
        <h1>Vérification de votre email</h1>

        {isLoading ? (
          <div className={styles.loadingContainer}>
            <p>Vérification en cours...</p>
            <div className={styles.spinner}></div>
          </div>
        ) : isSuccess ? (
          <div className={styles.successContainer}>
            <p className={styles.successMessage}>✓ Email vérifié avec succès!</p>
            <p>Redirection vers la page de connexion...</p>
          </div>
        ) : !token ? (
          <div className={styles.errorContainer}>
            <p className={styles.errorMessage}>❌ Token de vérification manquant</p>
            <p>Veuillez cliquer sur le lien dans votre email.</p>
            <Button onClick={() => navigate('/login')}>Retour à la connexion</Button>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            <p className={styles.errorMessage}>❌ Erreur de vérification</p>
            <p>{error}</p>
            <p>Veuillez réessayer ou créer un nouveau compte.</p>
            <Button onClick={() => navigate('/login')}>Retour à la connexion</Button>
          </div>
        ) : null}

        {email && (
          <p className={styles.emailInfo}>Email en cours de vérification: <strong>{email}</strong></p>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
