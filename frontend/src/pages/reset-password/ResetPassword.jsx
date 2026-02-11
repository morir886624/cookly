import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ResetPassword.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

/**
 * Reset password page.
 * User comes here after clickin in a confirmation email link
 *
 * @returns {JSX.element}
 */
const ResetPassword = () => {
  const [newPassword, setnewPassword] = useState('');
  const [newPasswordConfirmation, setnewPasswordConfirmation] = useState('');

  const navigate = useNavigate();
  return (
    <div className={styles.resetPassword}>
      <h1>Nouveau mot de passe</h1>
      <form className={styles.resetForm}>
        <FormGroup
          id="newPassword"
          label="Nouveau mot de passe"
          type="password"
          value={newPassword}
          onChange={(e) => setnewPassword(e.target.value)}
          required={true}
        />
        <FormGroup
          id="newPasswordConfirmation"
          label="Confirmer le nouveau mot de passe"
          type="password"
          value={newPasswordConfirmation}
          onChange={(e) => setnewPasswordConfirmation(e.target.value)}
          required={true}
          helper="Votre nouveau mot de passe doit contenir au moins 12 caractères"
        />
        <Button
          variant="primary"
          onClick={() => {
            console.warn('Etablir la confirmation de réinitialisation');
            navigate('/');
          }}
        >
          Réinitialiser
        </Button>
      </form>
    </div>
  );
};

export default ResetPassword;
