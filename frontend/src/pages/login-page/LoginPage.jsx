import styles from './LoginPage.module.css';
import Input from '@/components/atoms/input/Input.jsx'
import Button from '@/components/atoms/button/Button.jsx';
import { toast } from 'react-toastify';
import { useLoginStore } from '@/stores/loginStore';
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import FormGroup from '@/components/molecules/form-group/FormGroup';

const LoginPage = () => {
  const { loginUser, registerUser, error, isAuthenticated } = useLoginStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      toast.info("Connecter");
      navigate('/');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);


  const handleLogin = (e) => {
    e.preventDefault();
    loginUser({ email, password });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    registerUser({ email, password });
  };

  return (
    <div className={styles.loginpage}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>Connexion</h1>
      <form className={styles.loginForm}>
        <FormGroup
          id='email'
          type='email'
          label='Adresse e-mail'
          required={true}
          placeholder='exemple@mail.com'
        />
        <FormGroup
          id='password'
          type='password'
          label='Mot de passe'
          required={true}
          showPasswordReset={true}
        />
       
        <Button onClick={handleLogin}>Se connecter</Button>
        <h3>ou</h3>
        <div>
          <h5>Pas encore inscrit ?</h5>
          <Button onClick={handleRegister} variant='secondary' className={styles.button}>Créer un compte</Button>
        </div>
        <p>En créant un compte, vous acceptez nos <a href='' className={styles.links}>Conditions d'utilisations</a> et notre <a href='' className={styles.links}>Politique de confidentialité</a>.</p>
      </form>
    </div>
  );
};

export default LoginPage;
