import styles from './HomePage.module.css';
import FavoriteHeart  from "../../components/atoms/favorite-heart/FavoriteHeart";
import Badge from '../../components/atoms/badge/Badge';

const recipe = {
 status: "official"
}

const HomePage = () => {
  return (
    <div className={styles.homepage}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>HomePage</h1>
      <FavoriteHeart />
      <Badge variant={recipe.status}/>    
    </div>
  );
};

export default HomePage;
