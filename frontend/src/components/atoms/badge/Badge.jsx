import styles from './Badge.module.css';
import { Trophy, Check } from "lucide-react";

/**
 * 
 * @returns 
 */

const Badge = ({isOfficial, isApproved}) => {
  const iconMap = {
    official: Trophy,
    approved: Check,  
  }
  if (isOfficial) {
    const variant = 'official';
    const text = 'Officiel';
  } else if (isApproved) {
    const variant = 'official';
    const text = 'Officiel';
  }
  const   Icon = iconMap[variant]
  return (
    <div className={`${styles[variant]} ${styles.badge}`}>
     <Icon/> <p>{ text }</p>
    </div>
  );
};

export default Badge;
