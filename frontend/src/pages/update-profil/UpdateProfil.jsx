import styles from './UpdateProfil.module.css';
import FormGroup from '@/components/molecules/form-group/FormGroup';
import Button from '@/components/atoms/button/Button';
import { useNavigate } from 'react-router-dom';
import useLoginStore from '@/stores/loginStore';
import { useRef, useState } from 'react';
import useFormControl from '@/hooks/useFormControl';
import { maxLength, passwordStrength, required, emailCheck } from '@/utils/validators';
import { toast } from 'react-toastify';
import { updateUserPassword, updateUserProfile, uploadUserAvatar } from '@/services/api';
import ConfirmModal from '@/components/molecules/confirm-modal/ConfirmModal';

const UpdateProfil = () => {
  const navigate = useNavigate();
  const user = useLoginStore((s) => s.user);
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  // Destructure user
  const { userId, pseudonyme, email, avatar } = user;

  // Set up custom useFormControl
  const validationSchema = {
    pseudonyme: [required('Pseudonyme requis'), maxLength(100, '100 caractères maximum')],
    email: [required('Email requis'), emailCheck()],
    // TODO: activate for prod
    // newPassword: [passwordStrength()],
  };

  const {
    values,
    dirtyFields,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldError,
    touched,
    errors,
    reset,
  } = useFormControl(
    {
      pseudonyme: pseudonyme || '',
      email: email || '',
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
    validationSchema
  );

  // Check which section has changes
  // eslint-disable-next-line jsdoc/require-jsdoc
  const getModifiedSections = () => {
    return {
      identity: dirtyFields.pseudonyme || dirtyFields.email,
      security:
        dirtyFields.currentPassword || dirtyFields.newPassword || dirtyFields.confirmNewPassword,
      avatar: !!selectedFile,
    };
  };

  const sections = getModifiedSections();

  // File upload handler
  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Veuillez sélectionner une image');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("L'image doit faire moins de 2mb");
      return;
    }
    setSelectedFile(file);
  };

  const onSubmit = handleSubmit(async (values) => {
    // Errors managed in users.js
    if (sections.identity) {
      await updateUserProfile(userId, {
        pseudonyme: dirtyFields.pseudonyme ? values.pseudonyme : undefined,
        email: dirtyFields.email ? values.email : undefined,
      });
    }

    if (sections.security) {
      if (!values.currentPassword) {
        setFieldError(
          'currentPassword',
          "Vous devez renseigner un nouveau mot de passe et le confirmer pour changer l'ancien"
        );
        return;
      }
      if (!values.newPassword) {
        setFieldError('newPassword', 'Nouveau mot de passe requis');
        return;
      }
      if (values.newPassword !== values.confirmNewPassword) {
        setFieldError('confirmNewPassword', 'Les mots de passe doivent être identiques');
        return;
      }

      if (values.currentPassword && !values.newPassword) {
        setFieldError(
          'newPassword',
          "Vous devez renseigner un nouveau mot de passe et le confirmer pour changer l'ancien"
        );
        return;
      }
      await updateUserPassword(userId, {
        oldPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
    }

    if (sections.avatar) {
      await uploadUserAvatar(userId, selectedFile);
      setSelectedFile(null);
    }
  });

  if (!user) return <p>Chargement</p>;

  return (
    <div className={styles.updateProfil}>
      <form onSubmit={onSubmit}>
        <title>Modification profil - Cookly</title>
        <h1>Modification du profil</h1>
        <div className={styles.avatar}>
          <h2>Photo de profil</h2>
          <div className={styles.core}>
            <div className={styles.imageWrapper}>
              <img
                src={
                  avatar || 'https://cdn.pixabay.com/photo/2023/02/18/11/00/icon-7797704_640.png'
                }
                alt={`Photo de profil de ${pseudonyme || 'non trouvé'}`}
              />
            </div>
            <div className={styles.rightElement}>
              <p>Importer une nouvelle image</p>
              <input
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                type="file"
              />
              <Button variant="ghost" onClick={() => fileInputRef.current?.click()}>
                {selectedFile ? `${selectedFile.name} ✓` : 'Choisir un fichier...'}
              </Button>
              {/* TODO: Voir pour ajouter la fonctionnalité de récupérer un fichier image (.png, .jpg, .jpeg...) et de traiter ce fichier. */}
            </div>
          </div>
        </div>
        <div className={styles.informations}>
          <h2>Informations</h2>
          <FormGroup
            id="pseudonyme"
            label="Pseudonyme"
            type="text"
            value={values.pseudonyme}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.pseudonyme ? errors.pseudonyme : undefined}
          />
          <FormGroup
            id="email"
            label="Adresse e-mail"
            type="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.email ? errors.email : undefined}
          />
        </div>
        <div className={styles.security}>
          <h2>Sécurité</h2>
          <FormGroup
            id="currentPassword"
            label="Ancien mot de passe"
            type="password"
            value={values.currentPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.currentPassword ? errors.currentPassword : undefined}
          />
          <FormGroup
            id="newPassword"
            label="Nouveau mot de passe"
            type="password"
            value={values.newPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.newPassword ? errors.newPassword : undefined}
            helper="Minimum 12 caractères, une majuscule et un chiffre"
          />
          <FormGroup
            id="confirmNewPassword"
            label="Confirmer le nouveau mot de passe"
            type="password"
            value={values.confirmNewPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.confirmNewPassword ? errors.confirmNewPassword : undefined}
          />
        </div>
        <div className={styles.buttonWrapper}>
          <Button className={styles.button} variant="primary" type="submit">
            Enregistrer
          </Button>{' '}
          {/* TODO: Ajouter la fonctionnalité pour le submit du formulaire et implémentation dans la database. */}
          <Button
            className={styles.button}
            variant="ghost"
            onClick={() => {
              reset();
              navigate('/profile');
            }}
          >
            Annuler
          </Button>
        </div>
      </form>
      <div className={styles.dangerZone}>
        <h2>Zone dangeureuse</h2>
        <Button variant="logout">Supprimer le profil</Button>
      </div>
      {/* TODO: Intégrer la modale de confirmation */}
      {/* <ConfirmModal /> */}
    </div>
  );
};

export default UpdateProfil;
