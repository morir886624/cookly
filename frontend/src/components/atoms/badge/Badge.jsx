import styles from './Badge.module.css';
import { Trophy, Check } from "lucide-react";

/**
 * Badge Component
 * Displays a badge with icon to indicate recipe status
 * 
 * @param {boolean} isOfficial - If true, displays "Official" badge
 * @param {boolean} isApproved - If true, displays "Approved" badge
 * @returns {JSX.Element|null} Badge with icon or null if no status
 * 
 * @example
 * <Badge isOfficial={true} isApproved={false} />
 * <Badge isOfficial={false} isApproved={true} />
 */
const Badge = ({ isOfficial, isApproved }) => {
  const iconMap = {
    official: Trophy,
    approved: Check,
  }
  let variant = ''
  let text = ''
  if (isOfficial) {
    variant = 'official';
    text = 'Officiel';
  }
  if (isApproved) {
    variant = 'approved';
    text = 'Approuvé';
  }
  if (!isApproved && !isOfficial) return null;
  const Icon = iconMap[variant]
  return (
    <div className={`${styles[variant]} ${styles.badge}`}>
      <Icon /> <p>{text}</p>
    </div>
  );
};

export default Badge;
