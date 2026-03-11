import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '@/components/atoms/button/Button';
import { verifyEmailToken, getMe } from '@/services/api';
import styles from './VerifyEmail.module.css';
import { CheckCircle2, OctagonMinus, TriangleAlert } from 'lucide-react';
import useLoginStore from '../../stores/loginStore';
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
  const { setUser } = useLoginStore();
  const token = searchParams.get('token');

  // Verify email on component mount
  useEffect(() => {
    if (!token) {
      return;
    }

    let timer;

    const verify = async () => {
      setIsLoading(true);
      setError(null);
      try {
        await verifyEmailToken(token);
        const userData = await getMe();
        setUser(userData);
        setIsSuccess(true);
        toast.info('Redirection en cours...', { autoClose: 4000 });
        timer = setTimeout(() => {
          navigate('/');
        }, 5000);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    verify();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [token, navigate, setUser]);

  if (error) {
    if (import.meta.env.DEV) console.error(error);
  }
  return (
    <div className={styles.verifyEmail}>
      <title>Vérification de l&apos;adresse e-mail | Cookly</title>
      <meta
        name="description"
        content="Confirmez votre adresse e-mail pour activer ou mettre à jour votre compte Cookly."
      />
      <div className={styles.container}>
        <h1>Vérification de votre email</h1>

        {isLoading ? (
          <div className={styles.loadingContainer}>
            <p>Vérification en cours...</p>
            <div className={styles.spinner}></div>
          </div>
        ) : isSuccess ? (
          <div className={styles.successContainer}>
            <div className={`${styles.messageWrapper} ${styles.successMessage}`}>
              <CheckCircle2 />
              <p>Email vérifié avec succès!</p>
            </div>
            <p>Redirection vers la page de connexion...</p>
          </div>
        ) : !token ? (
          <div className={styles.errorContainer}>
            <div className={`${styles.messageWrapper} ${styles.errorMessage}`}>
              <OctagonMinus />
              <p>Token de vérification manquant</p>
            </div>

            <p>Veuillez cliquer sur le lien dans votre email.</p>

            <Button onClick={() => navigate('/login')}>Retour à la connexion</Button>
          </div>
        ) : error ? (
          <div className={styles.errorContainer}>
            <div className={`${styles.messageWrapper} ${styles.errorMessage}`}>
              <TriangleAlert />
              <p>Erreur de vérification</p>
            </div>
            <p>Veuillez réessayer ou créer un nouveau compte.</p>
            <Button onClick={() => navigate('/login')}>Retour à la connexion</Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default VerifyEmail;
