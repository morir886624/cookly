import styles from './DetailsSlider.module.css';
/**
 * TabSwitcher Molecule Component
 *
 * Three-tab selector for RecipeDetailsPage content sections.
 * Manages which section is displayed (ingredients, steps, reviews).
 * Parent component controls what to render based on activeTab.
 *
 * @param {object} props
 * @param {string} props.activeTab - Currently active tab: 'ingredients' | 'etapes' | 'avis'
 * @param {Function} props.onTabChange - Called when user clicks tab (receives tab id)
 *
 * @returns {JSX.Element} Tab switcher with three buttons
 *
 * @example
 * const [activeTab, setActiveTab] = useState('ingredients');
 *
 * <TabSwitcher
 *   activeTab={activeTab}
 *   onTabChange={setActiveTab}
 * />
 *
 * {activeTab === 'ingredients' && <IngredientsList />}
 * {activeTab === 'etapes' && <StepsList />}
 * {activeTab === 'avis' && <ReviewsList />}
 */
const DetailsSlider = ({ onTabChange, activeTab }) => {
  return (
    <div className={styles.detailsSlider}>
      <button
        className={`${styles.tab} ${activeTab === 'ingredients' ? styles.active : ''}`}
        onClick={() => onTabChange('ingredients')}
      >
        Ingrédients
      </button>
      <button
        className={`${styles.tab} ${activeTab === 'etapes' ? styles.active : ''}`}
        onClick={() => onTabChange('etapes')}
      >
        Etapes
      </button>
      <button
        className={`${styles.tab} ${activeTab === 'avis' ? styles.active : ''}`}
        onClick={() => onTabChange('avis')}
      >
        Avis
      </button>
    </div>
  );
};

export default DetailsSlider;
