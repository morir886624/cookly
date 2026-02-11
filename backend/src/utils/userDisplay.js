/**
 * Returns anonymized display name if user is marked as anonymized
 * Used across services when exposing author info to other users
 */
const getAuthorName = (user) => (user.anonymized ? 'Utilisateur supprimé' : user.pseudonyme);

export { getAuthorName };
