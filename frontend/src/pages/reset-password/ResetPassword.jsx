import FormGroup from '@/components/molecules/form-group/FormGroup';
import styles from './ResetPassword.module.css';
import Button from '@/components/atoms/button/Button';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useFormControl from '@/hooks/useFormControl';
import { passwordStrength, required } from '@/utils/validators';
import { resetPassword } from '@/services/api';

/**
 * Reset password page.
 * User comes here after clickin in a confirmation email link
 *
 * @returns {JSX.element}
 */
const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParam] = useSearchParams();
  const token = searchParam.get('token');

  const { values, errors, touched, handleChange, handleBlur, handleSubmit, setFieldError } =
    useFormControl(
      { newPassword: '', confirmPassword: '' },
      {
        newPassword: [required('Mot de passe requis'), passwordStrength()],
        confirmPassword: [required('Confirmation requise')],
      }
    );

  const onSubmit = async ({ newPassword, confirmPassword }) => {
    if (newPassword !== confirmPassword) {
      setFieldError('confirmPassword', 'Les mots de passe ne correspondent pas');
      return;
    }
    try {
      await resetPassword(token, newPassword);
      navigate('/login');
    } catch {
      navigate('/forgot-password');
    }
  };

  if (!token) {
    return (
      <div className={styles.resetPassword}>
        <h1>Lien invalide</h1>
        <p>Ce lien de réinitialisation est invalide ou a expiré.</p>
        <Button variant="ghost" onClick={() => navigate('/forgot-password')}>
          ➔ Refaire une demande
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.resetPassword}>
      <title>Nouveau mot de passe | Cookly</title>
      <meta name="description" content="Choisissez un nouveau mot de passe pour votre compte Cookly." />
      <h1>Nouveau mot de passe</h1>
      <form className={styles.resetForm} onSubmit={handleSubmit(onSubmit)}>
        <FormGroup
          id="newPassword"
          name="newPassword"
          label="Nouveau mot de passe"
          type="password"
          value={values.newPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.newPassword && errors.newPassword}
          required={true}
          helper="Minimum 12 caractères, une majuscule et un chiffre"
        />
        <FormGroup
          id="confirmPassword"
          name="confirmPassword"
          label="Confirmer le mot de passe"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={touched.confirmPassword && errors.confirmPassword}
          required={true}
        />
        <Button variant="primary" type="submit">
          Réinitialiser
        </Button>
      </form>
    </div>
  );
};

export default ResetPassword;
