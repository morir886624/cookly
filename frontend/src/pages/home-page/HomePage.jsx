import styles from './HomePage.module.css';
import FavoriteHeart from "../../components/atoms/favorite-heart/FavoriteHeart";
import Badge from '../../components/atoms/badge/Badge';
import Tag from '../../components/atoms/tag/Tag';


const HomePage = () => {
  return (
    <div className={styles.homepage}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>HomePage</h1>
      <FavoriteHeart />
      <Badge />
      <Tag label='Végé' isActive={false}/>
    </div>
  );
};

export default HomePage;
