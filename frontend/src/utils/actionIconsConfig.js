import {
  Eye,
  Trash2,
  EyeOff,
  Flag,
  CheckCircle,
  Ban,
  Pencil,
  TriangleAlert,
  MoveUp,
  MoveDown,
  Undo2,
  Check,
  X,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

/**
 * Maps action labels to Lucide icons and colors
 * Used by ActionsPopover for consistent styling
 */
export const ACTION_ICONS = {
  Continuer: { icon: Pencil, color: 'var(--color-secondary-500)', size: 24 },
  Modifier: { icon: Pencil, color: 'var(--color-secondary-500)', size: 24 },
  'Voir la recette': { icon: Eye, color: 'var(--color-neutral-700)', size: 24 },
  Supprimer: { icon: Trash2, color: 'var(--color-error-500)', size: 24 },
  Masquer: { icon: EyeOff, color: 'var(--color-warning-500)', size: 24 },
  Signaler: { icon: Flag, color: 'var(--color-error-500)', size: 24 },
  Corriger: { icon: TriangleAlert, color: 'var(--color-warning-500)', size: 24 },
  Valider: { icon: CheckCircle, color: 'var(--color-success-500)', size: 24 },
  Bannir: { icon: Ban, color: 'var(--color-error-500)', size: 24 },
  'Promouvoir admin': { icon: MoveUp, color: 'var(--color-success-500', size: 24 },
  'Promouvoir modérateur': { icon: MoveUp, color: 'var(--color-success-500', size: 24 },
  'Rétrograder membre': { icon: MoveDown, color: 'var(--color-error-500', size: 24 },
  Suspendre: { icon: TriangleAlert, color: 'var(--color-warning-500', size: 24 },
  'Bannir définitivement': { icon: Ban, color: 'var(--color-error-500', size: 24 },
  Rétablir: { icon: Undo2 },
  'Attribuer "Approuvée"': { icon: Check, color: 'var(--color-success-500)', size: 24 },
  'Retirer "Approuvée"': { icon: X, color: 'var(--color-error-500)', size: 24 },
  'Annuler la suppression du compte': { icon: Undo2 },
  Monter: { icon: ArrowUp },
  Descendre: { icon: ArrowDown },
  'Annuler le signalement': { icon: X, color: 'var(--color-error-500)' },
  Refuser: { icon: Ban, color: 'var(--color-error-500)' },
  Rejeter: { icon: Ban, color: 'var(--color-error-500)' },
  'Voir le commentaire': { icon: Eye, color: 'var(--color-neutral-700)', size: 24 },
  'Voir le contexte': { icon: Eye, color: 'var(--color-neutral-700)', size: 24 },
};
