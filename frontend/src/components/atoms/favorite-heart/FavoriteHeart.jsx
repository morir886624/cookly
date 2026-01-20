import { Heart } from 'lucide-react';
import styles from './FavoriteHeart.module.css';
import { toast } from 'react-toastify';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../button/Button';
import { useLoginStore } from '@/stores/loginStore';
//TODO: check logique pour qu'un coeur ne puis pas être noté en favoris si l'utilsateur n'est
// login... potentiel problème d'état si connecté -> favoris -> deconnecté
// TODO: retriéer valeures hardcodées

/**
 * FavoriteHeart Component
 * Heart button to mark a recipe as favorite
 * Shows toast confirmation and redirects to login if not authenticated
 *
 * @param {boolean} isFavorited - Initial favorite state (default: false)
 * @returns {JSX.Element}
 *
 * @todo Integrate authentication logic from store
 * @todo Replace hardcoded isLoggedIn with store value
 *
 * @example
 * <FavoriteHeart isFavorited={false} />
 */
const FavoriteHeart = ({ isFavorited = false }) => {
  const [isFav, setIsFav] = useState(isFavorited);
  const { isAuthenticated } = useLoginStore();
  const isLoggedIn = isAuthenticated;
  const navigate = useNavigate();
  const handleClick = () => {
    if (!isLoggedIn) {
      toast.info(
        <div className="custom-toast">
          <p>Veuillez vous connnecter pour ajouter aux favoris</p>
          <Button onClick={() => navigate('/login')} variant="secondary" size="medium">
            Se connecter
          </Button>
        </div>,
        { autoClose: 5000 }
      );
      return;
    }
    if (isFav) {
      toast.info('Recette retirée des favoris');
      setIsFav(!isFav);
    }
    if (!isFav) {
      toast.info('Recette ajoutée favoris');
      setIsFav(!isFav);
    }
  };
  return (
    <>
      <button onClick={handleClick} className={`${styles.favoriteheart} filled`}>
        <Heart fill={isFav ? 'currentColor' : 'none'} />
      </button>
    </>
  );
};

export default FavoriteHeart;
