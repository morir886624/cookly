import { z } from 'zod';

export const postRecipeSchema = z
  .object({
    title: z.string().min(3, 'Titre trop court').max(200, 'Titre trop long'),
    description: z.string().max(2000, 'Description trop longue').optional(),
    preparationTime: z.coerce.number().int().positive('Temps de préparation invalide'),
    cookingTime: z.coerce.number().int().min(0, 'Temps de cuisson invalide'),
    steps: z.array(
      z.object({
        description: z.string().max(500, 'Étape trop longue'),
      })
    ),
    tagIds: z.array(z.number().int()).min(1, 'Au moins un tag est requis'),
    ingredients: z
      .array(
        z.object({
          name: z.string(),
          ingredientId: z.number().int().positive(),
          quantity: z.number().positive(),
          unit: z.string(),
          unitId: z.number().int().positive(),
        })
      )
      .min(1, 'Au moins un ingrédient est requis'),
  })
  .loose();

export const postReviewSchema = z.object({
  comment: z.string().max(1000, 'Commentaire trop long').optional(),
  qualityRating: z.number().int().min(1).max(5).optional(),
  perceivedDifficulty: z.number().int().min(1).max(3).optional(),
});
