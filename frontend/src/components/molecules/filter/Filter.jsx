import { useState, useEffect } from 'react';
  import Tag from '../../atoms/tag/Tag';
  import styles from './Filter.module.css';

// TODO: check logic, remove comments

  /**
   * Filter Molecule
   * Displays searchable tag filters in a horizontally scrollable container
   * 
   * @param {Array} tags - All available tags: [{ id, label }, ...]
   * @param {function} onFilterChange - Callback that passes selected tag IDs to parent
   * @returns {JSX.Element}
   */
  const Filter = ({ tags, onFilterChange }) => {
    // Step 1: Track which tags are currently selected (array of tag IDs)
    const [selectedTags, setSelectedTags] = useState([]);

    // Step 2: When a tag is clicked, toggle it (add or remove from selectedTags)
    const handleTagClick = (tagId) => {
      // If tag already selected, remove it
      if (selectedTags.includes(tagId)) {
        setSelectedTags(selectedTags.filter(id => id !== tagId));
      } else {
        // If tag not selected, add it
        setSelectedTags([...selectedTags, tagId]);
      }
    };

    // Step 3: Whenever selectedTags changes, notify parent (HomePage)
    useEffect(() => {
      onFilterChange(selectedTags);
    }, [selectedTags, onFilterChange]);

    return (
      <div className={styles.filter}>
        {/* Search bar will go here (future) */}

        {/* Scrollable tag container */}
        <div className={styles.tagContainer}>
          {/* Step 4: Render each tag, checking if it's in selectedTags */}
          {tags.map(tag => (
            <Tag
              key={tag.id}
              label={tag.label}
              isActive={selectedTags.includes(tag.id)}
              onClick={() => handleTagClick(tag.id)}
            />
          ))}
        </div>
      </div>
    );
  };

  export default Filter;