import { forwardRef } from 'react';
import styles from './ConfirmModal.module.css';
import Button from '@/components/atoms/button/Button';

/**
 * Generic confirmation modal dialog component
 * Reusable for delete account, recipe creation, and other confirmations
 *
 * @param {object} props
 * @param {string} props.title - Modal title
 * @param {string} props.message - Modal description text
 * @param {Function} props.onConfirm - Confirm button callback
 * @param {Function} props.onCancel - Cancel button callback
 * @param {string} [props.confirmText='Confirmer'] - Confirm button label
 * @param {string} [props.cancelText='Annuler'] - Cancel button label
 * @param {string} [props.variant='primary'] - Confirm button variant (primary/danger)
 * @param {object} [props.secondaryAction] - Optional middle action button
 * @param {string} props.secondaryAction.text - Button label
 * @param {Function} props.secondaryAction.onClick - Button callback
 * @param {string} [props.secondaryAction.variant='secondary'] - Button variant
 * @param {ref} ref - Ref to the dialog element
 * @returns {JSX.Element}
 */
const ConfirmModal = forwardRef(function ConfirmModal(
  {
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Confirmer',
    cancelText = 'Annuler',
    variant = 'primary',
    disabledButton,
    secondaryAction,
    children,
  },
  ref
) {
  const handleBackdropClick = (e) => {
    if (e.target === ref?.current && e.button === 0) {
      handleCancel();
    }
  };

  const handleConfirm = () => {
    if (ref?.current) {
      ref.current.close();
    }
    onConfirm();
  };

  const handleSecondaryAction = () => {
    if (ref?.current) {
      ref.current.close();
    }
    secondaryAction.onClick();
  };

  const handleCancel = () => {
    if (ref?.current) {
      ref.current.close();
    }
    onCancel();
  };

  return (
    <div className={styles.confirmModal}>
      <dialog ref={ref} onMouseDown={handleBackdropClick}>
        <h3>{title}</h3>
        {message && <p>{message}</p>}{' '}
        {children && <div className={styles.formContent}>{children}</div>}
        <div className={styles.buttonWrapper}>
          <Button variant="secondary" onClick={handleCancel}>
            {cancelText}
          </Button>
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant ?? 'secondary'}
              onClick={handleSecondaryAction}
            >
              {secondaryAction.text}
            </Button>
          )}
          <Button variant={variant} onClick={handleConfirm} disabled={disabledButton}>
            {confirmText}
          </Button>
        </div>
      </dialog>
    </div>
  );
});

export default ConfirmModal;
