import styles from './Tag.module.css';

/**
 * Tag Component
 * Clickable tag button for filtering recipes by category
 * Used in filter containers to toggle active/inactive states
 *
 * @param {object} props
 * @param {string} props.label - Tag label text (e.g., "Vegan", "Rapide")
 * @param {boolean} props.isActive - Whether the tag is currently selected
 * @param {function} props.onClick - Callback function when tag is clicked
 * @param {string} [props.type='button']
 *
 * @returns {JSX.Element}
 *
 * @example
 * <Tag label="Vegan" isActive={false} onClick={() => handleTagClick(1)} />
 */
const Tag = ({ label, isActive, onClick, type = 'button' }) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`${styles.tag} ${isActive ? styles.active : styles.inactive}`}
    >
      <p>{label}</p>
    </button>
  );
};

export default Tag;
