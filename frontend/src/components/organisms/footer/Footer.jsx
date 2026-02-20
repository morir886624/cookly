import styles from './Footer.module.css';
import { NavLink } from 'react-router-dom';

const Footer = () => {
  return (
    <div className={styles.footer}>
      <p>© 2025 Cookly</p>
      <div className={styles.legals}>
        <NavLink to="/cgu">CGU</NavLink>
        <div className={styles.separator}></div>
        <NavLink to="/confidentialite">Confidentialité</NavLink>
        <div className={styles.separator}></div>
        <NavLink to="/mentions-legales">Mentions légales</NavLink>
      </div>
    </div>
  );
};

export default Footer;
