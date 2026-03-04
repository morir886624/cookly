import { useState } from 'react';
import styles from './RecipePreview.module.css';
import { useCreateRecipeStore } from '@/stores/useCreateRecipeStore';
import { useRecipeStore } from '@/stores/recipeStore';
import { getRecipePlaceholder } from '@/utils/recipePlaceholders';
import { cloudinaryUrl, cloudinarySrcset } from '@/utils/cloudinaryUrl';
import Tag from '@/components/atoms/tag/Tag';
import CookingTime from '@/components/atoms/cooking-time/CookingTime';
import DifficultyHats from '@/components/atoms/difficulty-hats/DifficultyHats';
import DetailsSlider from '@/components/atoms/details-slider/DetailsSlider';
import IngredientListItem from '@/components/atoms/ingredient-list-item/IngredientListItem';
import useLoginStore from '@/stores/loginStore';
import FavoriteHeart from '@/components/atoms/favorite-heart/FavoriteHeart';
import PortionsCounter from '@/components/atoms/portions-counter/PortionsCounter';

const PREVIEW_TABS = [
  { id: 'ingredients', label: 'Ingrédients' },
  { id: 'etapes', label: 'Etapes' },
];
const RecipePreview = () => {
  const user = useLoginStore((s) => s.user);
  const recipe = useCreateRecipeStore((s) => s.recipe);
  const allTags = useRecipeStore((s) => s.tags);
  const [activeTab, setActiveTab] = useState('ingredients');

  const photoSrc = recipe.photoUrl || getRecipePlaceholder(recipe.tagIds || []);
  const recipeTags = Array.isArray(allTags)
    ? allTags.filter((t) => recipe.tagIds.includes(t.id))
    : [];

  return (
    <div className={styles.recipePreview}>
      <div className={styles.imageHero}>
        <img
          src={cloudinaryUrl(photoSrc, { width: 680 })}
          srcSet={cloudinarySrcset(photoSrc, [400, 680, 1360])}
          sizes="(min-width: 768px) 680px, 100vw"
          alt={recipe.title}
        />
      </div>

      <section className={styles.sectionHero}>
        <div className={styles.heroRecette}>
          <div className={styles.tags}>
            {recipeTags.map((t) => (
              <Tag key={t.id} label={t.label} />
            ))}
          </div>

          <div className={styles.titles}>
            <h2>{recipe.title}</h2>
            <p>Par {user?.pseudonyme}</p>
          </div>

          <div className={styles.diffRating}>
            <PortionsCounter
              portions={recipe.defaultServings}
              onIncrement={() => {}}
              onDecrement={() => {}}
            />
            <CookingTime cookingTime={`${recipe.preparationTime} min`} />
            <DifficultyHats difficulty={recipe.declaredDifficulty} />
          </div>
        </div>

        <section className={styles.detailsSlider}>
          <div className={styles.detailsSliderElements}>
            <DetailsSlider activeTab={activeTab} onTabChange={setActiveTab} tabs={PREVIEW_TABS} />

            {activeTab === 'ingredients' && (
              <section>
                <ul className={styles.ingredients}>
                  {recipe.ingredients.map((ing, idx) => (
                    <IngredientListItem
                      key={`${ing.name}-${idx}`}
                      name={ing.name}
                      quantity={ing.quantity}
                      unit={ing.unit}
                    />
                  ))}
                </ul>
              </section>
            )}

            {activeTab === 'etapes' && (
              <section>
                <ol className={styles.steps}>
                  {recipe.steps.map((step, idx) => (
                    <li key={idx}>{step.description}</li>
                  ))}
                </ol>
              </section>
            )}
          </div>
        </section>
      </section>
    </div>
  );
};

export default RecipePreview;
