import { Star } from "lucide-react";
import styles from "./Star.module.css";

const Stars = ({ rating, className }) => {
    const totalStars = 5;

    return (
        <div className={styles.stars}>
            {Array.from({ length: totalStars }).map((_, index) => (
                <Star
                    key={index}
                    className={`${styles.starIcon} ${index < rating ? styles.filled : styles.empty
                        }`}
                />
            ))}
        </div>
    );
};

export default Stars;