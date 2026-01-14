import styles from './LoginPage.module.css';
import Input from '@/components/atoms/input/Input.jsx'
import Button from '@/components/atoms/button/Button.jsx';

const LoginPage = () => {
  return (
    <div className={styles.loginpage}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>Connexion</h1>
      <form className={styles.loginForm}>
        <Input
          label="Adresse e-mail"
          required={true}
          type="email"
          size="small"
          onChange
          placeHolder="exemple@gmail.com"
        />
       
          <Input
            label="Mot de passe"
            required={true}
            type="password"
            size="small"
            onChange
          />
          <a href="" className={styles.forgottenpassword}>Mot de passe oublié ?</a>
       
        <Button onClick className={styles.button}>Se connecter</Button>
        <h3>ou</h3>
        <div>
          <h5>Pas encore inscrit ?</h5>
          <Button onClick variant='secondary' className={styles.button}>Créer un compte</Button>
        </div>
        <p>En créant un compte, vous acceptez nos <a href='' className={styles.links}>Conditions d'utilisations</a> et notre <a href='' className={styles.links}>Politique de confidentialité</a>.</p>
      </form>
    </div>
  );
};

export default LoginPage;
