import Button from '@/components/atoms/button/Button';
import styles from './PageHeader.module.css';
import { Children } from 'react';

/**
 * Reusable page header component displayed at top of major pages
 *
 * Features:
 * - Title and subtitle for page context
 * - Optional action button (configurable text, click handler, variant)
 * - Responsive layout: stacked on mobile, side-by-side on desktop
 *
 * @param {object} props
 * @param {string} props.title - Page title (e.g., "Mes recettes")
 * @param {string} props.subtitle - Contextual subtitle (e.g., "recettes créées")
 * @param {object} [props.actionButton] - Optional action button config with { text, onClick, variant }
 *
 * @returns {JSX.Element} Page header with title, subtitle, optional button
 *
 * @example
 * <PageHeader
 *   title="Mes recettes"
 *   subtitle="recettes créées"
 *   actionButton={{
 *     text: "Créer une recette",
 *     onClick: () => navigate('/recipe-creation'),
 *     variant: 'primary'
 *   }}
 * />
 */
const PageHeader = ({ title, subtitle, actionButton, children }) => {
  const { onClick, text, variant = 'primary', disabled } = actionButton || {};

  return (
    <div className={styles.pageHeader}>
      {/* EXAMPLE content - Replace with your actual component JSX */}
      <h1>{title}</h1>
      {children}
      <p>{subtitle}</p>
      {actionButton && (
        <Button variant={variant} onClick={onClick} disabled={disabled}>
          {' '}
          {text}
        </Button>
      )}
    </div>
  );
};

export default PageHeader;
