import styles from './Badge.module.css';
import { Trophy, Check } from 'lucide-react';

/**
 * Badge Component
 * Displays a badge with icon to indicate recipe status
 *
 * @param {boolean} isOfficial - If true, displays "Official" badge
 * @param {boolean} isSponsored - If true, displays "Sponsored" badge
 * @returns {JSX.Element|null} Badge with icon or null if no status
 *
 * @example
 * <Badge isOfficial={true} isSponsored={false} />
 * <Badge isOfficial={false} isSponsored={true} />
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
