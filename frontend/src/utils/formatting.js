const formatQuantity = (q) => {
  if (!q && q !== 0) return '';
  return Math.round(q * 2) / 2;
};

export { formatQuantity };
