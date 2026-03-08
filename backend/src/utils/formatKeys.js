const toCamel = (str) => {
  return str.replace(/([-_][a-z])/gi, ($1) => {
    return $1.toUpperCase().replace('-', '').replace('_', '');
  });
};

const snakeToCamel = (obj) => {
  if (obj === null || typeof obj !== 'object' || obj instanceof Date) return obj;
  if (Array.isArray(obj)) return obj.map(snakeToCamel);
  const result = {};
  for (const key of Object.keys(obj)) {
    result[toCamel(key)] = snakeToCamel(obj[key]);
  }
  return result;
};

export { snakeToCamel };
