import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ForgotPassword.module.css'
import Button from '@/components/atoms/button/Button';
import { NavLink } from 'react-router-dom';

const ForgotPassword = () => {
    return (
        <div className={styles.loginPage}>
            <div className={styles.loginForm}>
                <h1>Mot de passe oublié ?</h1>
                <p>Entrer votre adresse e-mail pour recevoir un lien de réinitialisation.</p>
                <form>
                    <FormGroup
                        id='email'
                        label='Adresse e-mail'
                        type='email'
                        required={true}
                        placeholder='exemple@mail.com'
                    />
                    <Button variant='primary' className={styles.buttonSpacing}>Réinitialiser</Button>
                </form>
                <NavLink to='/login'>
                    <Button variant='secondary' className={styles.buttonSpacing}>➔ Retour à la connexion</Button>
                </NavLink>

            </div>
        </div>
    )
}

export default ForgotPassword;