import { Heart } from 'lucide-react';
import styles from './FavoriteHeart.module.css';
import { toast } from 'react-toastify';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const isLoggedIn = false;
  const navigate = useNavigate();
  const handleClick = () => {
    if (!isLoggedIn) {
      toast.info(
        <div>
          <p>Veuillez vous connnectez pour ajouter aux favoris</p>
          <button onClick={() => navigate('/login')}>Se connecter</button>
        </div>,
        { autoClose: 5000 }
      );
      return;
    }
    if (isFav) {
      toast.info('Recette retirée des favoris')
      setIsFav(!isFav);
    }
    if (!isFav) {
      toast.info('Recette ajoutée favoris')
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
