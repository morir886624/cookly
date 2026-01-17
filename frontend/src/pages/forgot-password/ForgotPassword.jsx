import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ForgotPassword.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const navigate = useNavigate();
  return (
    <div className={styles.loginPage}>
      <h1>Mot de passe oublié ?</h1>
      <p>Entrer votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
      <form className={styles.loginForm}>
        <FormGroup
          id="email"
          label="Adresse e-mail"
          type="email"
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
