import Button from '@/components/atoms/button/Button';
import styles from './Profile.module.css';
import { useNavigate } from 'react-router-dom';
import { ChartColumn, Settings, ShieldHalf, Triangle, TriangleAlert } from 'lucide-react';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import useLoginStore from '@/stores/loginStore';
import useNotificationsStore from '@/stores/notificationsStore';
import { getMyRecipes, getReports } from '@/services/api';
import { roleTranslate } from '@/utils/translation';
import { cloudinaryUrl } from '@/utils/cloudinaryUrl';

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
  const { user, logoutUser } = useLoginStore();
  const [pendingReportsCount, setPendingReportsCount] = useState(0);
  const [hiddenRecipesCount, setHiddenRecipesCount] = useState(0);
  // TODO: setup default servings and wire to actual user preferences
  // eslint-disable-next-line no-unused-vars
  const [usersDefaultServings, setUsersDefaultServings] = useState(defaultServings);
  const navigate = useNavigate();
  const { markAllRead } = useNotificationsStore();
  const isModerator = user?.role === 'moderator';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const countUniqueTargets = (reports) => {
          const uniqueRecipes = new Set(
            reports.filter((r) => r.type === 'recipe').map((r) => r.recipeId)
          );
          const uniqueReviews = new Set(
            reports.filter((r) => r.type === 'review').map((r) => r.reviews?.reviewId)
          );
          return uniqueRecipes.size + uniqueReviews.size;
        };
        if (isModerator) {
          const data = await getReports({ status: 'pending' });
          setPendingReportsCount(countUniqueTargets(data.reports));
        } else if (isAdmin) {
          const data = await getReports({ status: 'hidden' });
          setPendingReportsCount(countUniqueTargets(data.reports));
        }
      } catch {
        setPendingReportsCount(0);
      }
    };
    if (isModerator || isAdmin) fetchPendingCount();
  }, [isModerator, isAdmin]);

  useEffect(() => {
    const fetchHiddenRecipesCount = async () => {
      const data = await getMyRecipes(user.userId, 'hidden');
      setHiddenRecipesCount(data.recipes.length);
    };
    if (user) fetchHiddenRecipesCount();
  }, [user]);

  useEffect(() => {
    if (user) markAllRead(user.userId);
  }, [markAllRead, user]);

  const showBanner = (isModerator || isAdmin) && pendingReportsCount > 0;

  const handleLogout = () => {
    logoutUser();
    toast.info('Vous êtes déconnectés.');
    navigate('/');
  };

  return (
    <div className={styles.profile}>
      {hiddenRecipesCount > 0 && (
        <section className={`${styles.banner} ${styles.userHiddenWarning}`}>
          <div className={styles.heading}>
            <TriangleAlert />
            <span>Attention !</span>
          </div>
          <p>
            {hiddenRecipesCount} de vos recettes{' '}
            {hiddenRecipesCount > 1 ? 'ont été masquées' : 'a été masquée'}. Veuillez vérifier la
            raison et corriger.
          </p>
          <div className={styles.buttonWrapper}>
            <Button variant="secondary" onClick={() => navigate('/my-recipes#hidden')}>
              Voir
            </Button>
          </div>
        </section>
      )}
      {showBanner && (
        <section className={`${styles.banner} ${styles.gestion}`}>
          {isModerator ? (
            <>
              <div className={styles.heading}>
                <ShieldHalf />
                <span>Modération</span>
              </div>
              <p>
                {pendingReportsCount} {pendingReportsCount > 1 ? 'contenus' : 'contenu'}{' '}
                {pendingReportsCount > 1 ? 'signalés' : 'signalé'} en attente
              </p>
              <div className={styles.buttonWrapper}>
                <Button variant="secondary" onClick={() => navigate('/moderation')}>
                  Voir
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className={styles.heading}>
                <Settings />
                <span>Administration</span>
              </div>
              <p>
                {pendingReportsCount} {pendingReportsCount > 1 ? 'actions' : 'action'} en attente.
              </p>
              <div className={styles.buttonWrapper}>
                <Button variant="secondary" onClick={() => navigate('/administration')}>
                  Voir
                </Button>
              </div>
            </>
          )}
        </section>
      )}
      <header className={styles.container}>
        <div className={styles.user}>
          <div className={styles.avatar}>
            <img
              src={
                cloudinaryUrl(user?.avatarUrl, { width: 80, height: 80 }) ||
                'https://cdn.pixabay.com/photo/2023/02/18/11/00/icon-7797704_640.png'
              }
              alt={`Photo de ${user?.pseudonyme}`}
            />
          </div>
          <div className={styles.info}>
            <h1>{user?.pseudonyme}</h1>
            <p>{user?.email}</p>
            <p className={styles.role}>Rôle : {roleTranslate(user?.role)}</p>
          </div>
        </div>
        <div className={styles.button}>
          <Button
            onClick={() => {
              navigate('/profil-update');
              if (import.meta.env.DEV) console.error("Vérifier logique d'accés, route");
            }}
            variant="ghost"
          >
            Modifier le profil
          </Button>
        </div>
      </header>

      <section className={styles.container}>
        <header className={styles.header}>
          <ChartColumn />
          <h2>Statistiques :</h2>
        </header>
        <ul>
          <li>{recipes || '3'} recettes créées</li>
          <li>{favorites || '12'} favoris</li>
          <li>Membre depuis {createdAt || "aujourd'hui"}</li>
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
              portions={user.defaultServings}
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
        {(isModerator || isAdmin) && (
          <Button
            variant="secondary"
            onClick={() => (isModerator ? navigate('/moderation') : navigate('/administration'))}
          >
            {isModerator ? 'Modération' : 'Administration'}
          </Button>
        )}
      </div>
      <div className={styles.logoutWrapper}>
        <Button variant="logout" type="button" onClick={handleLogout}>
          Se déconnecter
        </Button>
      </div>
    </div>
  );
};

export default Profile;
