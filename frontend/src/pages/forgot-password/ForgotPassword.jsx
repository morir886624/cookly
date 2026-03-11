import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ForgotPassword.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import useFormControl from '@/hooks/useFormControl';
import { emailCheck, required } from '@/utils/validators';
import { requestPasswordReset } from '@/services/api';

/**
 * Forgot password page.
 * User comes here if user clicks on "Mot de passe oublié" during login
 *
 * @returns {JSX.element}
 */
const ForgotPassword = () => {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);

  const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useFormControl(
    { email: '' },
    { email: [required('Email requis'), emailCheck()] }
  );

  const onSubmit = async ({ email }) => {
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch {
      // toast géré dans le service
    }
  };
  if (submitted) {
    return (
      <div className={styles.forgotPassword}>
        <h1>Email envoyé</h1>
        <p>
          Si cette adresse est associée à un compte, vous recevrez un email dans quelques instants.
          Vérifiez vos spams si nécessaire.
        </p>
        <Button variant="ghost" onClick={() => navigate('/login')}>
          ➔ Retour à la connexion
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.forgotPassword}>
      <title>Mot de passe oublié | Cookly</title>
      <meta name="description" content="Réinitialisez votre mot de passe Cookly en recevant un lien par e-mail." />
      <h1>Mot de passe oublié ?</h1>
      <form className={styles.loginForm} onSubmit={handleSubmit(onSubmit)}>
        <p>Entrer votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
        <FormGroup
          id="email"
          label="Adresse e-mail"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.email && errors.email}
          required={true}
          placeholder="exemple@mail.com"
        />
        <Button variant="primary" type="submit">
          Envoyer le lien
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            navigate('/login');
          }}
          className={styles.buttonSpacing}
        >
          ➔ Retour à la connexion
        </Button>
      </form>
    </div>
  );
};

export default ForgotPassword;
