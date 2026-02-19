import { useState, useEffect, useMemo } from 'react';
import Tag from '../../atoms/tag/Tag';
import styles from './Filter.module.css';
import Input from '@/components/atoms/input/Input';
import Button from '@/components/atoms/button/Button';

/**
 * Filter Molecule
 *
 * Displays a searchable tag filter system with keyword search and horizontally scrollable tag chips.
 * Manages both text search and tag selection state, calling parent callback on any filter change.
 *
 * @param {object} props
 *
 * DATA & CALLBACKS
 * @param {Array} [props.tags=[]] - Available tags to filter by: [{ id: number, label: string }, ...]
 * @param {object} [props.selectedFilters] - Current filter state
 * @param {Array} [props.selectedFilters.tagIds=[]] - Currently selected tag IDs
 * @param {string} [props.selectedFilters.searchText=''] - Current search query text
 * @param {Function} props.onFilterChange - Callback fired on any filter change
 *   Called with: { tagIds: number[], searchText: string }
 *
 * @returns {JSX.Element} A filter container with search input and tag filter chips
 *
 * @example
 * <Filter
 *   tags={[
 *     { id: 1, label: 'Végétarien' },
 *     { id: 2, label: 'Vegan' }
 *   ]}
 *   selectedFilters={{ tagIds: [1], searchText: 'salade' }}
 *   onFilterChange={(filters) => console.log(filters)}
 * />
 */
const Filter = ({
  tags = [],
  selectedFilters = { tagIds: [], searchText: '' },
  onFilterChange,
}) => {
  const [searchText, setSearchText] = useState(selectedFilters.searchText);
  const [selectedTagIds, setSelectedTagIds] = useState(selectedFilters.tagIds);

  useEffect(() => {
    setSearchText(selectedFilters.searchText);
    setSelectedTagIds(selectedFilters.tagIds);
  }, [selectedFilters]);

  const sortedTags = useMemo(() => {
    return [...tags].sort((a, b) => {
      const aActive = selectedTagIds.includes(Number(a.id)) ? 0 : 1;
      const bActive = selectedTagIds.includes(Number(b.id)) ? 0 : 1;
      return aActive - bActive;
    });
  }, [selectedTagIds, tags]);

  const hasActiveFilters = selectedTagIds.length > 0 || searchText.length > 0;

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleTagClick = (tagId) => {
    const newTagIds = selectedTagIds.includes(tagId)
      ? selectedTagIds.filter((id) => id !== tagId)
      : [...selectedTagIds, tagId];

    setSelectedTagIds(newTagIds);
    onFilterChange({ tagIds: newTagIds, searchText });
  };

  // eslint-disable-next-line jsdoc/require-jsdoc
  const handleSearchChange = (e) => {
    const newSearchText = e.target.value;
    setSearchText(newSearchText);
    onFilterChange({ tagIds: selectedTagIds, searchText: newSearchText });
  };

  const handleReset = () => {
    setSearchText('');
    setSelectedTagIds([]);
    onFilterChange({ tagIds: [], searchText: '' });
  };

  return (
    <div className={styles.filter}>
      <div className={styles.top}>
        <Input
          type="text"
          placeholder="Recherche par mot-clef"
          value={searchText}
          onChange={handleSearchChange}
          isFilter={true}
        />

        <div className={styles.filterActions}>
          <Button
            type="button"
            variant={hasActiveFilters ? 'ghost' : 'disabled'}
            className={styles.resetButton}
            onClick={handleReset}
          >
            Réinitialiser les filtres
          </Button>
        </div>
      </div>
      <div className={styles.tagWrapper}>
        {sortedTags.map((tag) => (
          <Tag
            key={tag.id}
            label={tag.label}
            isActive={selectedTagIds.includes(Number(tag.id))}
            onClick={() => handleTagClick(tag.id)}
          />
        ))}
      </div>
    </div>
  );
};
export default Filter;
