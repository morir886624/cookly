const cloudinaryUrl = (url, { width, height, crop = 'fill' } = {}) => {
  if (!url?.includes('res.cloudinary.com')) return url;
  const t = ['f_auto', 'q_auto'];
  if (width) t.push(`w_${width}`);
  if (height) t.push(`h_${height}`);
  if (width || height) t.push(`c_${crop}`);
  return url.replace('upload/', `/upload/${t.join(',')}/`);
};

const cloudinarySrcset = (url, widths, options = {}) => {
  if (!url?.includes('res.cloudinary.com')) return undefined;
  return widths.map((w) => `${cloudinaryUrl(url, { ...options, width: w })} ${w}w`).join(', ');
};

export { cloudinarySrcset, cloudinaryUrl };
