import styles from './Badge.module.css';
import { Trophy, Check } from 'lucide-react';
/*
 * @param {object} props
 * @param {boolean} props.isOfficial - If true, displays "Official" badge
 * @param {boolean} props.isSponsored - If true, displays "Sponsored" badge
 * @param {'small'|'large'} [props.size='small']
 */
const Badge = ({ isOfficial, isSponsored, size = 'small' }) => {
  const iconMap = {
    official: Trophy,
    sponsored: Check,
  };
  let variant = '';
  let text = '';
  if (isOfficial) {
    variant = 'official';
    text = 'Officiel';
  }
  if (isSponsored) {
    variant = 'sponsored';
    text = 'Approuvé';
  }
  if (!isSponsored && !isOfficial) return null;
  const Icon = iconMap[variant];
  return (
    <div className={`${styles[variant]} ${styles[size]} ${styles.badge}`}>
      <Icon /> <p>{text}</p>
    </div>
  );
};

export default Badge;
