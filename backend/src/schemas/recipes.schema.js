import { z } from 'zod';

export const postRecipeSchema = z
  .object({
    statusId: z.coerce.number().int().positive(),
    title: z.string().min(3, 'Titre trop court').max(200, 'Titre trop long').optional(),
    description: z.string().max(2000, 'Description trop longue').optional(),
    preparationTime: z.coerce.number().int().min(0, 'Temps de préparation invalide').optional(),
    cookingTime: z.coerce.number().int().min(0, 'Temps de cuisson invalide').optional(),
    defaultServings: z.coerce.number().int().positive().optional(),
    declaredDifficulty: z.coerce.number().int().min(1).max(3).optional(),
    steps: z.array(z.object({ description: z.string().max(500, 'Étape trop longue') })).optional(),
    tagIds: z.array(z.number().int()).optional(),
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
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.statusId === 1) return; // brouillon — aucune validation requise

    if (!data.title) {
      ctx.addIssue({ code: 'custom', message: 'Titre requis', path: ['title'] });
    }
    if (data.preparationTime === undefined) {
      ctx.addIssue({
        code: 'custom',
        message: 'Temps de préparation requis',
        path: ['preparationTime'],
      });
    }
    if (data.cookingTime === undefined) {
      ctx.addIssue({ code: 'custom', message: 'Temps de cuisson requis', path: ['cookingTime'] });
    }
    if (!data.tagIds?.length) {
      ctx.addIssue({ code: 'custom', message: 'Au moins un tag est requis', path: ['tagIds'] });
    }
    if (!data.ingredients?.length) {
      ctx.addIssue({
        code: 'custom',
        message: 'Au moins un ingrédient est requis',
        path: ['ingredients'],
      });
    }
    if (!data.steps?.length) {
      ctx.addIssue({ code: 'custom', message: 'Au moins une étape est requise', path: ['steps'] });
    }
  })
  .loose();

export const postReviewSchema = z.object({
  comment: z.string().max(1000, 'Commentaire trop long').optional(),
  qualityRating: z.number().int().min(1).max(5).optional(),
  perceivedDifficulty: z.number().int().min(1).max(3).optional(),
});
