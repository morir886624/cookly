import { NavLink } from 'react-router-dom';
import { House, ScrollText, Settings, ShoppingCart, User } from 'lucide-react';
import styles from './NavBar.module.css';
import useLoginStore from '../../../stores/loginStore';
import useNotificationStore from '../../../stores/notificationsStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useEffect } from 'react';

const Navbar = () => {
  const { isAuthenticated, user } = useLoginStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();
  const sessionCount = useSessionStore((s) => s.sessionRecipes.length);
  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUnreadCount(user.userId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user]);

  const closeAdminPopover = () => {
    document.getElementById('adminActions').hidePopover();
  };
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
              <div className={styles.profilWrapper}>
                <ShoppingCart size={24} className={`${styles['nav-icon']} icon`} />
                {sessionCount > 0 && <span className={styles.notifDot}>{sessionCount}</span>}
              </div>{' '}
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
            {isAuthenticated && user?.role === 'admin' ? (
              <>
                <button
                  popoverTarget="adminActions"
                  className={`${styles['nav-link']} ${styles.adminButton}`}
                >
                  <Settings size={24} className={`${styles['nav-icon']} icon`} />
                  <p className="caption">Gestion</p>
                </button>

                <ul popover="auto" id="adminActions" className={styles.adminActions}>
                  <li>
                    <NavLink
                      to="/profile"
                      onClick={closeAdminPopover}
                      className={({ isActive }) =>
                        isActive
                          ? `${styles['nav-link']} ${styles.active}`
                          : `${styles['nav-link']}`
                      }
                    >
                      <div className={styles.profilWrapper}>
                        <User size={24} className={`${styles['nav-icon']} icon`} />
                        {unreadCount > 0 && <span className={styles.notifDot}>{unreadCount}</span>}
                      </div>
                      <p className="caption">Profil</p>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/administration"
                      onClick={closeAdminPopover}
                      className={({ isActive }) =>
                        isActive
                          ? `${styles['nav-link']} ${styles.active}`
                          : `${styles['nav-link']}`
                      }
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <g clipPath="url(#clip0_570_8183)">
                          <path
                            d="M4.353 18.5135C5.5345 18.221 6.752 17.892 7.6255 17.892C7.967 17.892 8.256 17.9425 8.4695 18.0645C9.2065 18.487 9.6285 20.1985 10.092 21.8155C10.7105 21.933 11.347 22 12 22C12.653 22 13.2895 21.933 13.908 21.816C14.371 20.199 14.7935 18.4875 15.53 18.0655C15.7435 17.943 16.0325 17.893 16.374 17.893C17.2475 17.893 18.4655 18.222 19.6465 18.5145C20.449 17.5905 21.079 16.5195 21.4995 15.348C20.3275 14.145 19.0635 12.9025 19.0635 12.001C19.0635 11.099 20.3275 9.857 21.4995 8.654C21.079 7.4825 20.449 6.4115 19.6465 5.4875C18.465 5.78 17.2475 6.109 16.374 6.109C16.0325 6.109 15.7435 6.0585 15.53 5.9365C14.793 5.514 14.371 3.8025 13.9075 2.1855C13.2895 2.067 12.653 2 12 2C11.347 2 10.7105 2.067 10.092 2.184C9.629 3.801 9.2065 5.5125 8.4695 5.9345C8.256 6.057 7.967 6.107 7.6255 6.107C6.752 6.107 5.534 5.778 4.353 5.4855C3.5505 6.4105 2.9205 7.481 2.5 8.653C3.672 9.856 4.936 11.098 4.936 12C4.936 12.902 3.6725 14.144 2.5 15.347C2.9205 16.5185 3.5505 17.5895 4.353 18.5135ZM9 12C9 10.343 10.343 9 12 9C13.657 9 15 10.343 15 12C15 13.657 13.657 15 12 15C10.343 15 9 13.657 9 12Z"
                            fill="currentColor"
                          />
                        </g>
                        <defs>
                          <clipPath id="clip0_570_8183">
                            <rect width="24" height="24" fill="white" />
                          </clipPath>
                        </defs>
                      </svg>

                      <p className="caption">Administration</p>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/user-management"
                      onClick={closeAdminPopover}
                      className={({ isActive }) =>
                        isActive
                          ? `${styles['nav-link']} ${styles.active}`
                          : `${styles['nav-link']}`
                      }
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M16.5957 12.2358C18.4885 12.2358 20.1173 10.5454 20.1173 8.34434C20.1173 6.16972 18.4797 4.55859 16.5957 4.55859C14.7116 4.55859 13.074 6.20495 13.074 8.36195C13.074 10.5454 14.7028 12.2358 16.5957 12.2358ZM6.46217 12.4383C8.09974 12.4383 9.52603 10.9592 9.52603 9.04869C9.52603 7.15582 8.09096 5.75594 6.46217 5.75594C4.82464 5.75594 3.38079 7.19101 3.38957 9.06631C3.38957 10.9592 4.81586 12.4383 6.46217 12.4383ZM1.5495 20.3883H8.24061C7.32501 19.0589 8.44311 16.3825 10.336 14.921C9.35876 14.2695 8.09974 13.7853 6.45339 13.7853C2.48276 13.7853 0 16.717 0 19.1558C0 19.9481 0.440186 20.3883 1.5495 20.3883ZM11.0579 20.3883H22.1246C23.5068 20.3883 24 19.9921 24 19.2174C24 16.9459 21.1562 13.8117 16.5868 13.8117C12.0264 13.8117 9.18266 16.9459 9.18266 19.2174C9.18266 19.9921 9.67569 20.3883 11.0579 20.3883Z"
                          fill="currentColor"
                        />
                      </svg>

                      <p className="caption">Gestion utilisateurs</p>
                    </NavLink>
                  </li>
                  <li>
                    <NavLink
                      to="/ingredients-tags-management"
                      onClick={closeAdminPopover}
                      className={({ isActive }) =>
                        isActive
                          ? `${styles['nav-link']} ${styles.active}`
                          : `${styles['nav-link']}`
                      }
                    >
                      {/* <User size={24} className={`${styles['nav-icon']} icon`} /> */}
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M23.9943 8.78025C23.9386 8.27939 23.4877 7.91845 22.9866 7.97409L20.9523 8.20017L22.7059 6.44653C23.0622 6.09014 23.0622 5.5124 22.7059 5.15601C22.3495 4.79972 21.7718 4.79972 21.4154 5.15601L19.6619 6.90961L19.8878 4.87542C19.9435 4.37451 19.5825 3.92334 19.0816 3.86775C18.5807 3.81239 18.1295 4.17309 18.0738 4.67395L17.7515 7.57533C17.1796 7.23689 16.5516 7.05572 15.916 7.05572C15.7794 7.05572 15.6444 7.06415 15.5112 7.07986C14.3712 5.30503 12.3742 4.35375 9.68123 4.31208L10.1402 3.13101C10.3228 2.66123 10.09 2.13243 9.6202 1.9499C9.15056 1.76737 8.62162 2.00015 8.43905 2.46993L7.71398 4.33542C7.51303 4.3185 7.31203 4.30987 7.1122 4.30987C2.52591 4.30992 0 6.82889 0 11.4029C0 13.576 0.833859 15.631 2.34797 17.1892C3.5122 18.3874 4.98112 19.1919 6.58387 19.5284L5.87433 20.7389C5.66433 21.0972 5.72264 21.552 6.01631 21.8456C6.19214 22.0215 6.42572 22.1129 6.66183 22.1129C6.81998 22.1129 6.97926 22.0719 7.12303 21.9876L18.8777 15.0971C19.9443 14.4719 20.6372 13.48 20.7789 12.3757C20.8781 11.6021 20.7007 10.814 20.2856 10.1105L23.1882 9.78797C23.6891 9.73232 24.05 9.2812 23.9943 8.78025ZM1.82508 11.4029C1.82508 8.39704 3.06928 6.70162 5.61675 6.25542L5.28337 6.51239C4.88419 6.82003 4.81003 7.39303 5.11767 7.79226C5.29744 8.02551 5.56772 8.14781 5.84114 8.14781C6.03558 8.14781 6.23166 8.08589 6.39755 7.95801L7.39181 7.1917V8.16965C7.39181 8.67361 7.80037 9.08222 8.30437 9.08222C8.80837 9.08222 9.21694 8.67365 9.21694 8.16965V7.1917L10.2112 7.95801C10.3771 8.08589 10.5731 8.14781 10.7676 8.14781C11.0409 8.14781 11.3113 8.02551 11.4911 7.79226C11.7987 7.39307 11.7245 6.82012 11.3254 6.51239L10.9969 6.25917C12.2263 6.47981 13.159 6.99497 13.7854 7.79962C13.3916 8.10792 13.0456 8.50617 12.7653 8.98434L7.57303 17.8413C4.30987 17.4806 1.82508 14.7479 1.82508 11.4029ZM18.9686 12.1434C18.9192 12.5285 18.7257 12.8849 18.4124 13.1817L16.4374 11.2066C16.081 10.8503 15.5032 10.8502 15.1469 11.2066C14.7905 11.563 14.7905 12.1407 15.1468 12.4971L16.831 14.1814L9.21792 18.6442L11.7837 14.2673L12.1071 14.5906C12.2852 14.7688 12.5188 14.858 12.7523 14.858C12.9858 14.858 13.2195 14.7689 13.3976 14.5907C13.754 14.2343 13.754 13.6566 13.3976 13.3002L12.7376 12.6402L14.3396 9.9074C14.722 9.25514 15.2966 8.88098 15.9162 8.88098C16.4051 8.88098 16.8868 9.1042 17.3091 9.52645L18.3357 10.5531C18.814 11.0313 19.0388 11.5962 18.9686 12.1434Z"
                          fill="currentColor"
                        />
                      </svg>

                      <p className="caption">Gestion ingrédients et labels</p>
                    </NavLink>
                  </li>
                </ul>
              </>
            ) : isAuthenticated ? (
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  isActive ? `${styles['nav-link']} ${styles.active}` : `${styles['nav-link']}`
                }
              >
                <div className={styles.profilWrapper}>
                  <User size={24} className={`${styles['nav-icon']} icon`} />
                  {unreadCount > 0 && <span className={styles.notifDot}>{unreadCount}</span>}
                </div>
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
        </ul>
      </nav>
    </div>
  );
};

export default Navbar;
