import cron from 'node-cron';
import { deleteObsoleteTokens } from '../repositories/auth.repository.js';
import cronLogger from '../utils/cronLogger.js';

export const startCleanupTokensJob = () => {
  cron.schedule('0 3 * * *', async () => {
    try {
      const { count } = await deleteObsoleteTokens();
      cronLogger.info('cleanupTokens', `${count} token(s) supprimé(s)`);
    } catch (error) {
      cronLogger.error('cleanupTokens', error.message);
    }
  });
  console.log('[cron:cleanupTokens] Démarré');
};

export const runCleanupTokensTest = async () => {
  const { count } = await deleteObsoleteTokens();
  cronLogger.info('cleanupTokens', `${count} token(s) supprimé(s)`);
};
