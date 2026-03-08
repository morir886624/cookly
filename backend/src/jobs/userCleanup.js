import cron from 'node-cron';
import { findUserToWipe, wipeUserPersonnalInfo } from '../repositories/users.repository.js';
import cronLogger from '../utils/cronLogger.js';

export const startUsersCleanupJob = () => {
  cron.schedule('30 3 * * *', async () => {
    try {
      const users = await findUserToWipe();
      for (const user of users) {
        await wipeUserPersonnalInfo(user.user_id);
        cronLogger.info('userCleanup', `Données supprimées pour utilisateur #${user.user_id}`);
      }
      cronLogger.info('userCleanup', `${users.length} compte(s) traité(s)`);
    } catch (error) {
      cronLogger.error('userCleanup', error.message);
    }
  });
  console.log('[cron:userCleanup] Démarré');
};
export const runUsersCleanupTest = async () => {
  const users = await findUserToWipe();
  for (const user of users) {
    await wipeUserPersonnalInfo(user.user_id);
    cronLogger.info('userCleanup', `Données supprimées pour utilisateur #${user.user_id}`);
  }
  cronLogger.info('userCleanup', `${users.length} compte(s) traité(s)`);
};
