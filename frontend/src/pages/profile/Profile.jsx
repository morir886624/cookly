import Button from '@/components/atoms/button/Button';
import styles from './Profile.module.css';
import { useNavigate } from 'react-router-dom';
import { ChartColumn, Settings, ShieldHalf, Triangle } from 'lucide-react';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useLoginStore } from '@/stores/loginStore';

/**
 * User profile page - displays profile information, statistics, and preferences
 *
 * Features:
 * - Shows user avatar, name, email, and role
 * - Displays user statistics (recipes created, favorites, member since)
 * - Allows user to modify default serving size preference
 * - Conditional moderation alert for moderators/admins with pending reports
 * - Links to edit profile, my recipes, my favorites, and moderation dashboard
 *
 * @param {object} props
 * @param {number} [props.recipes] - Number of recipes created by user
 * @param {string} [props.createdAt] - User account creation date
 * @param {number} [props.favorites] - Number of favorite recipes
 * @param {number} [props.defaultServings] - User's default serving size preference
 *
 * @returns {JSX.Element} User profile page with sections and action buttons
 *
 * @todo Build fetchPendingReports() in recipeStore - currently needs implementation
 * @todo Enable real user data from useLoginStore when auth is fully implemented
 */
const Profile = ({ recipes, createdAt, favorites, defaultServings }) => {
  // Données test
  const user = {
    pseudonyme: 'Jean Dupont',
    email: 'jean@gamil.com',
    role: 'admin',
    avatar: 'https://picsum.photos/200/300',
  };

  // TODO: get real const back on
  // const { user } = useLoginStore();
  const [pendingReportsCount, setPendingReportsCount] = useState(1);
  const [usersDefaultServings, setUsersDefaultServings] = useState(defaultServings);
  const navigate = useNavigate();
  const { logoutUser, isAuthenticated } = useLoginStore();
  useEffect(() => {
    const isModerator = user?.role === 'moderator' || user?.role === 'administrator';
    if (isModerator) {
      // TODO: Build fetchPendingReports() in recipeStore
      // const count = await useRecipeStore.fetchPendingReports()
      setPendingReportsCount(count);
      // eslint-disable-next-line no-undef
      fetchPendingReports();
    }
  }, [user]);
  
  useEffect(() => {
    if (!isAuthenticated) {
      toast.info('Déconnexion');
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const isModerator = user?.role === 'moderator' || user?.role === 'admin';
  const showModeratorBanner = isModerator && pendingReportsCount > 0;

  const handleLogout = (e) => {
    e.preventDefault();
    logoutUser()
  }
  return (
    <div className={styles.profile}>
      {showModeratorBanner && (
        <section className={styles.moderationAlert}>
          <div className={styles.heading}>
            <ShieldHalf />
            <span>Modération</span>
          </div>
          <p>{pendingReportsCount} signalements en attente</p>
          <div className={styles.buttonWrapper}>
            <Button variant="secondary" onClick={() => navigate('/moderation')}>
              Voir
            </Button>
          </div>
        </section>
      )}
      <header className={styles.container}>
        <div className={styles.user}>
          <div className={styles.avatar}>
            <img src={user?.avatar} alt={`Photo de ${user?.pseudonyme}`} />
          </div>
          <div className={styles.info}>
            <h1>{user?.pseudonyme}</h1>
            <p>{user?.email}</p>
            <p>Rôle : {user?.role}</p>
          </div>
        </div>
        <div className={styles.button}>
          <Button
            onClick={() => {
              navigate('/update-profile');
              console.error("Vérifier logique d'accés, route");
            }}
            variant="ghost"
          >
            Modifier le profile
          </Button>
        </div>
      </header>

      <section className={styles.container}>
        <header className={styles.header}>
          <ChartColumn />
          <h2>Statistiques :</h2>
        </header>
        <ul>
          <li>{recipes} recettes créées</li>
          <li>{favorites} favors</li>
          <li>Membre depuis {createdAt}</li>
        </ul>
      </section>

      <section className={styles.container}>
        <header className={styles.header}>
          <Settings />
          <h2>Préférences :</h2>
        </header>

        <details className={styles.defaultServings}>
          <summary>
            <h3>Portions par défaut</h3>
            <Triangle />
          </summary>
          <div className={styles.counter}>
            <PortionsCounter
              portions={usersDefaultServings}
              onIncrement={() => setUsersDefaultServings((prev) => prev + 1)}
              onDecrement={() => setUsersDefaultServings((prev) => prev - 1)}
            />
          </div>
        </details>
      </section>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => navigate('/my-recipes')}>
          Mes recettes
        </Button>
        <Button variant="secondary" onClick={() => navigate('/favorites')}>
          Mes favoris
        </Button>
        <Button variant="secondary"> Modération</Button>
      </div>
      <div className={styles.logoutWrapper}>
        <Button variant="logout" onClick={handleLogout}>Se déconnecter</Button>
      </div>
    </div>
  );
};

export default Profile;
