import styles from './InputSelect.module.css';
import { Triangle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

/**
 * InputSelect Component
 *
 * A reusable custom dropdown select component.
 * Allows users to select a value from a predefined list of options.
 *
 * @component
 * @example
 * <InputSelect
 *   value={selectedOption}
 *   onChange={(option) => setSelectedOption(option)}
 *   options={['Option 1', 'Option 2', 'Option 3']}
 *   placeholder="Choisir depuis le menu"
 *   size="medium"
 *   disabled={false}
 * />
 *
 * @param {Object} props
 * @param {string} props.value - Currently selected value.
 * @param {(option: string) => void} props.onChange - Callback triggered when an option is selected.
 * @param {string[]} props.options - List of selectable options.
 * @param {string} [props.placeholder="Choisir depuis le menu"] - Placeholder text displayed when no value is selected.
 * @param {'small'|'medium'|'large'} [props.size="medium"] - Size variant of the select.
 * @param {boolean} [props.disabled=false] - Whether the select is disabled.
 * @param {string} [props.className] - Additional CSS classes.
 *
 * @returns {JSX.Element} Custom dropdown select component.
 */
function InputSelect({
  value,
  onChange,
  options,
  placeholder = 'Choisir depuis le menu',
  size = 'medium',
  disabled = false,
  className,
}) {
  /** Controls the dropdown open state */
  const [isOpen, setIsOpen] = useState(false);

  /** Reference used to detect outside clicks */
  const dropdownRef = useRef(null);

  /**
   * Closes the dropdown when clicking outside of the component
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Handles option selection
   *
   * @param {string} option - Selected option
   */
  const handleSelect = (option) => {
    onChange(option === value ? '' : option);
    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className={`${styles.customSelectContainer} ${styles[size]} ${className || ''}`}
    >
      <div
        className={`${styles.formSelect} ${isOpen ? styles.active : ''} ${
          value ? styles.hasValue : ''
        }`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        role="listbox"
        aria-expanded={isOpen}
      >
        {value || placeholder}
      </div>

      <div className={`${styles.selectArrow} ${isOpen ? styles.open : ''}`}>
        <Triangle className={styles.arrowIcon} />
      </div>

      <div className={`${styles.dropdownMenu} ${isOpen ? styles.open : ''}`}>
        {options.map((option, index) => (
          <div
            key={index}
            role="option"
            tabIndex={0}
            className={`${styles.dropdownOption} ${value === option ? styles.selected : ''}`}
            onClick={() => handleSelect(option)}
            onKeyDown={(e) => e.key === 'Enter' && handleSelect(option)}
          >
            {option}
          </div>
        ))}
      </div>
    </div>
  );
}

export default InputSelect;
