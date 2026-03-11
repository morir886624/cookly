import Button from '@/components/atoms/button/Button';
import styles from './Profile.module.css';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChartColumn, Settings, ShieldHalf, Triangle, TriangleAlert } from 'lucide-react';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import useLoginStore from '@/stores/loginStore';
import useNotificationsStore from '@/stores/notificationsStore';
import {
  exportUserData,
  fetchRecipesByStatus,
  getMyRecipes,
  getReports,
  updatePreferences,
} from '@/services/api';
import { roleTranslate } from '@/utils/translation';
import { cloudinaryUrl } from '@/utils/cloudinaryUrl';
import { useFavoriteStore } from '@/stores/favoriteStore';
import { DateTime } from 'luxon';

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
 * @returns {JSX.Element} User profile page with sections and action buttons
 *
 */
const Profile = () => {
  const { user, logoutUser } = useLoginStore();
  const setUser = useLoginStore((s) => s.setUser);
  const [pendingReportsCount, setPendingReportsCount] = useState(0);
  const [hiddenRecipesCount, setHiddenRecipesCount] = useState(0);
  const [createdRecipeCount, setCreatedRecipeCount] = useState(0);
  const [usersDefaultServings, setUsersDefaultServings] = useState(user.defaultServings || '-');
  const [isExporting, setIsExporting] = useState(false);
  const navigate = useNavigate();

  const { markAllRead } = useNotificationsStore();
  const { favorites } = useFavoriteStore();

  const isModerator = user?.role === 'moderator';
  const isAdmin = user?.role === 'admin';

  const creationDate = user?.createdAt ? DateTime.fromISO(user.createdAt) : null;
  const memberSince = creationDate?.toLocaleString() ?? '-';

  // Moderation
  useEffect(() => {
    const fetchPendingCount = async () => {
      try {
        const countUniqueTargets = (reports) => {
          const uniqueRecipes = new Set(
            reports.filter((r) => r.type === 'recipe').map((r) => r.recipeId)
          );
          const uniqueReviews = new Set(
            reports.filter((r) => r.type === 'review').map((r) => r.reviews?.reviewsId)
          );
          return uniqueRecipes.size + uniqueReviews.size;
        };
        if (isModerator) {
          const data = await getReports({ status: 'pending' });

          setPendingReportsCount(countUniqueTargets(data.reports));
        } else if (isAdmin) {
          const [reportsData, pendingData] = await Promise.all([
            getReports({ status: 'hidden' }),
            fetchRecipesByStatus('pending'),
          ]);
          const reportCount = countUniqueTargets(reportsData.reports);
          const pendingCount = pendingData.recipes.length;
          setPendingReportsCount(reportCount + pendingCount);
        }
      } catch {
        setPendingReportsCount(0);
      }
    };
    if (isModerator || isAdmin) fetchPendingCount();
  }, [isModerator, isAdmin]);

  // User stats and hidden recipes warning
  useEffect(() => {
    const fetchRecipesCount = async () => {
      const data = await getMyRecipes(user.userId);
      setCreatedRecipeCount(data.recipes.length);
      setHiddenRecipesCount(data.recipes.filter((r) => r.status === 'hidden').length);
    };

    if (user) fetchRecipesCount();
  }, [user]);

  // Notifications
  useEffect(() => {
    if (user) markAllRead(user.userId);
  }, [markAllRead, user]);

  // Preferences auto-synchronyze
  useEffect(() => {
    if (usersDefaultServings === (user?.defaultServings ?? '-')) return;
    const timer = setTimeout(() => {
      updatePreferences(user.userId, usersDefaultServings);
      setUser({ ...user, defaultServings: usersDefaultServings });
    }, 800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usersDefaultServings]);

  // Export data
  const handleExport = async () => {
    setIsExporting(true);
    await exportUserData(user.userId);
    setIsExporting(false);
  };

  const showBanner = (isModerator || isAdmin) && pendingReportsCount > 0;

  const handleLogout = () => {
    logoutUser();
    toast.info('Vous êtes déconnectés.');
    navigate('/');
  };

  return (
    <div className={styles.profile}>
      <title>Mon profil | Cookly</title>
      <meta
        name="description"
        content="Consultez vos statistiques, recettes créées et avis sur Cookly."
      />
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
          <li>{createdRecipeCount} recettes créées</li>
          <li>{favorites.length} favoris</li>
          <li>Membre depuis le {memberSince}</li>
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

        <details className={styles.defaultServings}>
          <summary>
            <h3>Données personnelles</h3>
            <Triangle />
          </summary>
          <div className={styles.rgpdContent}>
            <p className={styles.rgpdText}>
              Les informations renseignées sur votre profil sont collectées et utilisées par Cookly
              aux fins de gestion de votre compte. Le traitement repose de fait sur notre intérêt
              légitime à garantir le bon fonctionnement du produit et de nos services associés.
              Elles sont à destination exclusive des services concernés de Cookly et ne sont en
              aucun cas transmises. Elles sont conservées pendant toute la durée du compte actif et
              peuvent être supprimées sur simple demande à l&apos;administration ou lors de la
              suppression de votre compte. Vous pouvez accéder et exporter vos données grâce au
              bouton ci-dessous. Vous disposez également du droit d&apos;opposition tel que
              mentionné dans les dispositions du Règlement UE 2016/679 dit RGPD.
            </p>
            <div className={styles.rgpdActions}>
              <Button variant="ghost" onClick={handleExport} disabled={isExporting}>
                {isExporting ? 'Export en cours...' : 'Export de données'}
              </Button>
              <NavLink to="/rgpd" className={styles.rgpdLink}>
                Politique des données
              </NavLink>
            </div>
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
