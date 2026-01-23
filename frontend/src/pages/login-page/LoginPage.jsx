import styles from './LoginPage.module.css';
import Button from '@/components/atoms/button/Button.jsx';
import { toast } from 'react-toastify';
import { useLoginStore } from '@/stores/loginStore';
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import FormGroup from '@/components/molecules/form-group/FormGroup';

9; /**
 * LoginPage Component
 *
 * Authentication page providing login and registration forms.
 * Manages email/password input and communicates with the authentication store.
 * Redirects to home page upon successful authentication.
 *
 * @returns {JSX.Element} Login page with dual form interface
 */
const LoginPage = () => {
  const { loginUser, registerUser, error, isAuthenticated } = useLoginStore();
  const navigate = useNavigate();

  // Controlles inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Auth managemnt from store
  useEffect(() => {
    if (isAuthenticated) {
      toast.info('Connexion réussie');
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Error management from store
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleLogin = (e) => {
    e.preventDefault();

    loginUser({ email, password });
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleRegister = (e) => {
    e.preventDefault();
    registerUser({ email, password });
  };

  return (
    <div className={styles.loginpage}>
      <h1>Connexion</h1>
      <form className={styles.loginForm} onSubmit={handleLogin}>
        <FormGroup
          id="email"
          type="email"
          label="Adresse e-mail"
          required={true}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="exemple@mail.com"
        />
        <FormGroup
          id="password"
          type="password"
          label="Mot de passe"
          required={true}
          showPasswordReset={true}
          onChange={(e) => setPassword(e.target.value)}
          value={password}
        />
        <Button onClick={handleLogin}>Se connecter</Button>
        <div className={styles.separator}>
          <div className={styles.line}></div>
          <p>ou</p>
          <div className={styles.line}></div>
        </div>
        <div>
          <p>Pas encore inscrit ?</p>
          <Button onClick={handleRegister} variant="secondary" className={styles.button}>
            Créer un compte
          </Button>
        </div>
        <p>
          En créant un compte, vous acceptez nos{' '}
          <NavLink to="/cgu" className={styles.links}>
            Conditions d&#39;utilisations
          </NavLink>{' '}
          et notre{' '}
          <NavLink to="/confidentialite" className={styles.links}>
            Politique de confidentialité
          </NavLink>
          .
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
