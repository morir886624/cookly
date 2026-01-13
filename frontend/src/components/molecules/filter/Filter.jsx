import { useState, useEffect } from 'react';
  import Tag from '../../atoms/tag/Tag';
  import styles from './Filter.module.css';
import Input from '@/components/atoms/input/Input';

// TODO: check logic, remove comments

  /**
   * Filter Molecule
   * Displays searchable tag filters in a horizontally scrollable container
   * 
   * @param {Array} tags - All available tags: [{ id, label }, ...]
   * @param {function} onFilterChange - Callback that passes selected tag IDs to parent
   * @returns {JSX.Element}
   */
  const Filter = ({ tags=[], selectedFilters = {tagIds: [], searchText: ""}, onFilterChange }) => {

    const [searchText, setSearchText] = useState(selectedFilters.searchText);
    const [selectedTagIds, setSelectedTagIds] = useState(selectedFilters.tagIds);

    useEffect(() => {
      setSearchText(selectedFilters.searchText);
      setSelectedTagIds(selectedFilters.tagIds);
    }, [selectedFilters])

  const handleTagClick = (tagId) => {
    const tagIdNumber = Number(tagId);  // ← CONVERT TO NUMBER
    const newTagIds = selectedTagIds.includes(tagIdNumber)
    ? selectedTagIds.filter(id => id !== tagIdNumber)
    : [...selectedTagIds, tagIdNumber];

      setSelectedTagIds(newTagIds);
      onFilterChange({ tagIds: newTagIds, searchText});
    };

    const handleSearchChange = (e) => {
      const newSearchText = e.target.value;
      setSearchText(newSearchText);
      onFilterChange({ tagIds: selectedTagIds, searchText: newSearchText});
    }

    return (
      <div className={styles.filter}>
                <Input
          type="text"
          placeholder="Recherche par mot-clef"
          value={searchText}
          onChange={handleSearchChange}
        />
        <div className={styles.tagWrapper}>
          {tags.map(tag => (
            <Tag 
              key={tag.id}
              label={tag.label}
              isActive={selectedTagIds.includes(Number(tag.id))}
              onClick={() => handleTagClick(tag.id)}
              />))}
        </div>
      </div>
    );
  };
  export default Filter;