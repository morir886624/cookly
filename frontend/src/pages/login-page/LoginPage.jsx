import styles from './LoginPage.module.css';
import Button from '@/components/atoms/button/Button.jsx';
import { toast } from 'react-toastify';
import { useLoginStore } from '@/stores/loginStore';
import { useEffect } from 'react';
import { NavLink, useFormAction, useNavigate } from 'react-router-dom';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import { minLength, required, email } from '@/utils/validators';
import useFormControl from '@/hooks/useFormControl';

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
  const {
    loginUser,
    registerUser,
    error,
    isAuthenticated,
    registrationEmail,
    loading,
    clearErrors,
  } = useLoginStore();
  const navigate = useNavigate();

  const loginSchema = {
    email: [required('Email requis'), email()],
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
  }, [isAuthenticated, navigate]);

  // Redirect to email verification after successful registration
  /*useEffect(() => {
    if (registrationEmail) {
      toast.success(`Un email de validation a été envoyé à ${registrationEmail}`, {
        position: 'top-center',
        autoClose: 3000,
      });
      
      // Redirect after 2 seconds to allow user to see the toast
      const timer = setTimeout(() => {
        navigate(`/verify-email?email=${encodeURIComponent(registrationEmail)}`);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [registrationEmail, navigate]);*/

  // Error management from store
  useEffect(() => {
    if (error) {
      toast.error(error);
      clearErrors();
    }
  }, [error]);

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleLoginSubmit = (formValues) => {
    loginUser(formValues);
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleRegisterSubmit = (formValues) => {
    registerUser(formValues);
  };

  return (
    <div className={styles.loginpage}>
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
