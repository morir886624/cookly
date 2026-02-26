import styles from './LoginPage.module.css';
import Button from '@/components/atoms/button/Button.jsx';
import { toast } from 'react-toastify';
import useLoginStore from '@/stores/loginStore';
import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import { minLength, required, emailCheck } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';
import { register } from '@/services/api';

/**
 * LoginPage Component
 *
 * Authentication page providing login and registration forms.
 * Manages email/password input and communicates with the authentication store.
 * Redirects to home page upon successful authentication.
 *
 * @returns {JSX.Element} Login page with dual form interface
 */
const LoginPage = () => {
  const { login, error, isAuthenticated, loading, clearErrors } = useLoginStore();
  const navigate = useNavigate();

  const loginSchema = {
    email: [required('Email requis'), emailCheck()],
    // TODO: set minLenght to 12 for prod, and cpaital letter and number
    password: [required('Mot de passe requis'), minLength(3)],
  };

  const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useFormControl(
    { email: '', password: '' },
    loginSchema
  );

  // Auth managemnt from store
  useEffect(() => {
    if (isAuthenticated) {
      toast.info('Connexion réussie');
      navigate('/');
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get('sessionExpired')) {
      toast.error('Votre session a expiré, veuillez vous reconnecter');
      window.history.replaceState({}, '', '/login');
    }
  }, [isAuthenticated, navigate]);

  // Triggers toast when redirected from apiClient and cleans URL
  // (Removes params)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sessionExpired')) {
      toast.error('Votre session a expiré, veuillez vous reconnecter');
      window.history.replaceState({}, '', '/login');
    }
  }, []);

  // Error management from store
  useEffect(() => {
    if (error) {
      toast.error(error, { autoClose: false });
      clearErrors();
    }
  }, [error, clearErrors]);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleLoginSubmit = (formValues) => {
    login(formValues);
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleRegisterSubmit = async (formValues) => {
    await register(formValues);
  };

  return (
    <div className={styles.loginpage}>
      <title>Connexion | Cookly</title>
      <h1>Connexion</h1>
      <form className={styles.loginForm} onSubmit={handleSubmit(handleLoginSubmit)}>
        <FormGroup
          id="email"
          type="email"
          label="Adresse e-mail"
          required={true}
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.email && errors.email}
          placeholder="exemple@mail.com"
        />
        <FormGroup
          id="password"
          type="password"
          label="Mot de passe"
          required
          showPasswordReset
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.password && errors.password}
        />

        <Button type="submit" disabled={loading}>
          {loading ? 'Connexion...' : 'Se connecter'}
        </Button>
        <div className={styles.separator}>
          <div className={styles.line}></div>
          <p>ou</p>
          <div className={styles.line}></div>
        </div>
        <div>
          <p>Pas encore inscrit ?</p>
          <Button
            type="button"
            onClick={handleSubmit(handleRegisterSubmit)}
            variant="secondary"
            className={styles.button}
            disabled={loading}
          >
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
