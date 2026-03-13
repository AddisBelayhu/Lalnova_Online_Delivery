// Intelligent image loading with lazy loading and placeholder
export const getOptimizedImageUrl = (url, width = 400) => {
  if (!url) return '/api/placeholder/400/250';
  
  // If using a CDN, add width parameter for optimization
  if (url.includes('cloudinary') || url.includes('imgix')) {
    return `${url}?w=${width}&q=80&auto=format`;
  }
  
  return url;
};

// Generate blur placeholder for better UX
export const getImagePlaceholder = (width = 400, height = 250) => {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'%3E%3Crect fill='%23f3f4f6' width='${width}' height='${height}'/%3E%3C/svg%3E`;
};

// Preload critical images
export const preloadImage = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};
