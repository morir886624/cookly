export const roleTranslate = (role) => {
  if (role === 'moderator') {
    return 'modérateur(trice)';
  }
  if (role === 'admin') {
    return 'aministrateur(trice)';
  }
  if (role === 'user') {
    return 'membre';
  }
};

export const statusTranslate = (status) => {
  if (status === 'published') {
    return 'publiée';
  }
  if (status === 'pendding') {
    return 'En attente';
  }
  if (status === 'hidden') {
    return 'masquée';
  }
}