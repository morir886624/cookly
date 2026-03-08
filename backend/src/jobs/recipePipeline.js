import cron from 'node-cron';
import {
  findRecipesForDeletionReminder,
  findRecipeForArchive,
  archiveRecipe,
} from '../repositories/recipes.repository.js';
import { sendRecipeDeletionWarning } from '../services/mail.service.js';
import cronLogger from '../utils/cronLogger.js';

export const startRecipesPipelineJob = () => {
  cron.schedule('15 3 * * *', async () => {
    try {
      const toRemind = await findRecipesForDeletionReminder();
      for (const recipe of toRemind) {
        try {
          await sendRecipeDeletionWarning(
            recipe.users.email,
            recipe.users.pseudonyme,
            recipe.title,
            recipe.recipe_id
          );
          cronLogger.info('recipePipeline', `Rappel envoyé pour recette #${recipe.recipe_id}`);
        } catch (error) {
          cronLogger.error(
            'recipePipeline',
            `Échec rappel recette #${recipe.recipe_id}: ${error.message}`
          );
        }
      }
      const toArchive = await findRecipeForArchive();
      for (const recipe of toArchive) {
        await archiveRecipe(recipe.recipe_id);
        cronLogger.info('recipePipeline', `Recette #${recipe.recipe_id} archivée`);
      }
      cronLogger.info(
        'recipePipeline',
        `${toRemind.length} rappel(s), ${toArchive.length} archivage(s)`
      );
    } catch (error) {
      cronLogger.error('recipePipeline', error.message);
    }
  });
  console.log('[cron:recipePipeline] Démarré');
};

export const runRecipesPipelineTest = async () => {
  const toRemind = await findRecipesForDeletionReminder();
  for (const recipe of toRemind) {
    try {
      await sendRecipeDeletionWarning(
        recipe.users.email,
        recipe.users.pseudonyme,
        recipe.title,
        recipe.recipe_id
      );
      cronLogger.info('recipePipeline', `Rappel envoyé pour recette #${recipe.recipe_id}`);
    } catch (error) {
      cronLogger.error(
        'recipePipeline',
        `Échec rappel recette #${recipe.recipe_id}: ${error.message}`
      );
    }
  }
  const toArchive = await findRecipeForArchive();
  for (const recipe of toArchive) {
    await archiveRecipe(recipe.recipe_id);
    cronLogger.info('recipePipeline', `Recette #${recipe.recipe_id} archivée`);
  }
  cronLogger.info(
    'recipePipeline',
    `${toRemind.length} rappel(s), ${toArchive.length} archivage(s)`
  );
};
