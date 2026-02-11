import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ForgotPassword.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

/**
 * Forgot password page.
 * User comes here if user clicks on "Mot de passe oublié" during login
 *
 * @returns {JSX.element}
 */
const ForgotPassword = () => {
  const navigate = useNavigate();

  // Controlles inputs
  const [email, setEmail] = useState('');

  return (
    <div className={styles.forgotPassword}>
      <h1>Mot de passe oublié ?</h1>
      <form className={styles.loginForm}>
        <p>Entrer votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
        <FormGroup
          id="email"
          label="Adresse e-mail"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required={true}
          placeholder="exemple@mail.com"
        />
        <Button
          variant="primary"
          onClick={() => console.warn('Etablir la route de reset avec email')}
        >
          Envoyer le lien
        </Button>
        <Button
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
