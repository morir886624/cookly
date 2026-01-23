import { NavLink } from 'react-router-dom';
import { House, ScrollText, ShoppingCart, User } from 'lucide-react';
import styles from './NavBar.module.css';
import { useLoginStore } from '../../../stores/loginStore';

const Navbar = () => {
  const { isAuthenticated } = useLoginStore();
  return (
    <div className={styles.navbar}>
      <header className={styles.logo}>
        <NavLink to="/">
          <img src="/logo/logo-200x50.svg" alt=""></img>
        </NavLink>
      </header>
      <nav>
        <ul className={styles['nav-links']}>
          <li>
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
              }
            >
              <House size={24} className={`${styles['nav-icon']} icon`} />
              <p className="caption">Accueil</p>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/session"
              className={({ isActive }) =>
                isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
              }
            >
              <ShoppingCart size={24} className={`${styles['nav-icon']} icon`} />
              <p className="caption">Session</p>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/shopping-list"
              className={({ isActive }) =>
                isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
              }
            >
              <ScrollText size={24} className={`${styles['nav-icon']} icon`} />
              <p className="caption">Liste</p>
            </NavLink>
          </li>
          <li>
            {isAuthenticated ? (
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
                }
              >
                <User size={24} className={`${styles['nav-icon']} icon`} />
                <p className="caption">Profil</p>
              </NavLink>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
                }
              >
                <User size={24} className={`${styles['nav-icon']} icon`} />
                <p className="caption">Connexion</p>
              </NavLink>
            )}
          </li>
          <li className={styles.hidden}></li>
          <li className={styles.hidden}></li>
          <li className={styles.hidden}></li>
          <li className={styles.hidden}></li>
        </ul>
      </nav>
    </div>
  );
};

export default Navbar;
