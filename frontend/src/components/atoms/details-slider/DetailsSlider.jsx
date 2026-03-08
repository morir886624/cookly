import styles from './DetailsSlider.module.css';

const DEFAULT_TABS = [
  { id: 'ingredients', label: 'Ingrédients' },
  { id: 'etapes', label: 'Etapes' },
  { id: 'avis', label: 'Avis' },
];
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
 * @param {Array<{id:string,label:string}>} [props.tabs] - Optional tabs override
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
const DetailsSlider = ({ onTabChange, activeTab, tabs = DEFAULT_TABS }) => {
  return (
    <div className={styles.detailsSlider}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default DetailsSlider;
