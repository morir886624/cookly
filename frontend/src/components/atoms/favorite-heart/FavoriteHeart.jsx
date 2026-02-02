import { Heart } from "lucide-react";
import styles from "./FavoriteHeart.module.css";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Button from "../button/Button";
import useLoginStore from "@/stores/loginStore";
import { useFavoriteStore } from "@/stores/favoriteStore";

/**
 * FavoriteHeart — UI component that toggles a recipe as favorite.
 *
 * Displays a heart icon that can be filled or outlined depending on whether
 * the recipe is currently marked as favorite by the user. Handles authentication
 * checks, favorite toggling, and feedback via toast notifications.
 *
 * If the user is not authenticated, a toast appears with a button that redirects
 * to the login page.
 *
 * Favorite updates are delegated to the global favorite store (`useFavoriteStore`).
 *
 * @component
 *
 * @param {object} props - Component properties
 * @param {number|string} props.recipeId - ID of the recipe to toggle as favorite
 *
 * @returns {JSX.Element} Interactive button with a heart icon
 *
 * @example
 * <FavoriteHeart recipeId={42} />
 */

const FavoriteHeart = ({ recipeId }) => {
  const navigate = useNavigate();

  // Auth
  const { isAuthenticated, user } = useLoginStore();
  const userId = user?.userId;

  // Favorites store
  const {
    toggleFavorite,
    isFavorite,
  } = useFavoriteStore();

  const isFav = isFavorite(recipeId);

  const handleClick = async () => {
    if (!isAuthenticated || !userId) {
      toast.info(
        <div className="custom-toast">
          <p>Veuillez vous connecter pour ajouter aux favoris</p>
          <Button
            onClick={() => navigate("/login")}
            variant="secondary"
            size="medium"
          >
            Se connecter
          </Button>
        </div>,
        { autoClose: 5000 }
      );
      return;
    }
    try {
      await toggleFavorite(userId, recipeId);
      toast[isFav ? "info" : "success"](
        isFav
          ? "Recette retirée des favoris"
          : "Recette ajoutée aux favoris"
      );
    } catch {
      toast.error("Erreur lors de la mise à jour des favoris");
    }
  };

  return (
    <button onClick={handleClick} className={styles.favoriteheart}>
      <Heart fill={isFav ? "currentColor" : "none"} />
    </button>
  );
};

export default FavoriteHeart;