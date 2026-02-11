import styles from './LoadingCard.module.css';

/**
 * LoadingCard loader component with shimmer animation
 *
 * Displays a placeholder while content is loading with an animated shimmer effect
 *
 * @param {object} props
 * @param {number} [props.height=180] - Height in pixels
 * @param {number} [props.count=3] - Number of skeleton cards to display
 *
 * @returns {JSX.Element} LoadingCard card container
 */
const LoadingCard = ({ count = 3 }) => {
  return (
    <div className={styles.loadingCardsGrid}>
      {Array.from({ length: count }).map((_, i) => (
        <div className={styles.loadingCard} key={i}>
          <h3>Chargement...</h3>
        </div>
      ))}
    </div>
  );
};

export default LoadingCard;
