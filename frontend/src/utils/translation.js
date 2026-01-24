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
