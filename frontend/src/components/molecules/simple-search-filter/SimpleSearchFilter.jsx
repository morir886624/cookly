import Input from '@/components/atoms/input/Input';
import styles from './SimpleSearchFilter.module.css';
import InputSelect from '@/components/atoms/input-select/InputSelect';
const SimpleSearchFilter = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  categoryOptions,
  categoryValue,
  onCategoryChange,
}) => {
  return (
    <div className={styles.simpleSearchFilter}>
      <Input
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder}
        isFilter
        size="medium"
      />
      {categoryOptions && (
        <InputSelect
          value={categoryValue}
          onChange={onCategoryChange}
          options={categoryOptions}
          placeholder="Toutes catégories"
          size="small"
        />
      )}
    </div>
  );
};

export default SimpleSearchFilter;
