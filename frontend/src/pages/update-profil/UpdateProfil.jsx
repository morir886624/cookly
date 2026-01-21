import styles from "./UpdateProfil.module.css"
import FormGroup from "@/components/molecules/form-group/FormGroup";
import Button from "@/components/atoms/button/Button";
import { useNavigate } from 'react-router-dom';

const UpdateProfil = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.container}>
            <title>Modification profil - Cookly</title>
            <h1>Modification du profil</h1>
            <form>
                <div className={styles.divVariant}>
                    <h2>Photo de profil</h2>
                    <div className={styles.imageWrapper}>
                        <img
                            className={styles.profilPicture}
                            src="https://cdn.pixabay.com/photo/2023/02/18/11/00/icon-7797704_640.png"
                            alt="Photo de profil"
                        />
                    </div>
                    <div className={styles.rightElement}>
                        <p>Importer une nouvelle image</p>
                        <Button variant="ghost" onClick>Choisir un fichier...</Button>
                        {/* TODO: Voir pour ajouter la fonctionnalité de récupérer un fichier image (.png, .jpg, .jpeg...) et de traiter ce fichier. */}
                    </div>
                </div>
                <h2>Informations</h2>
                <FormGroup //TODO: Voir pour mettre le pseudo actuel du compte dans le placeholder.
                    id="pseudo"
                    label="Pseudo"
                    required={false}
                    type="text"
                    placeholder="Jean Dupont"
                />
                <FormGroup //TODO: Voir pour mettre le mail actuel du compte dans le placeholder.
                    id="mail"
                    label="Adresse e-mail"
                    required={false}
                    type="email"
                    placeholder="jean.dupont@gmail.com"
                />
                <div className={styles.divVariant} >
                    <h2>Sécurité</h2>
                    <FormGroup
                        id="ancien-mdp"
                        label="Ancien mot de passe"
                        required={false}
                        type="password"
                    />
                    <FormGroup
                        id="ancien-mdp"
                        label="Ancien mot de passe"
                        required={false}
                        type="password"
                    />
                    <FormGroup
                        id="nouveau-mdp"
                        label="Nouveau mot de passe"
                        required={false}
                        type="password"
                        helper="Votre nouveau mot le passe doit contenir au moins 12 caractères."
                    />
                    <FormGroup
                        id="confirm-mdp"
                        label="Confirmer le nouveau mot de passe"
                        required={false}
                        type="password"
                    />
                </div>
                <Button className={styles.button} variant="primary" type="submit" >Enregistrer</Button> {/* TODO: Ajouter la fonctionnalité pour le submit du formulaire et implémentation dans la database. */}
                <Button className={styles.button} variant="ghost" onClick={() => navigate("/profile")} >Annuler</Button>
            </form>
        </div>
    )
}

export default UpdateProfil;