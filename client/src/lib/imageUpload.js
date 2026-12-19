/**
 * Compresses an image file in the browser using an HTML Canvas (max 1400px, WebP)
 * so uploads from phone cameras are fast and lightweight.
 */
export async function compressImageFile(file, maxWidth = 1400, quality = 0.82) {
  if (typeof window === 'undefined') return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, '');
          const compressed = new File([blob], `${baseName}.webp`, {
            type: 'image/webp',
          });
          resolve(compressed.size < file.size ? compressed : file);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Compresses and uploads an image file to /api/upload (Cloudinary CDN or compressed fallback).
 */
export async function uploadImageToCloud(file, folder = 'hostels') {
  const optimized = await compressImageFile(file);
  const formData = new FormData();
  formData.append('file', optimized);
  formData.append('folder', folder);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers,
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data.success || !data.url) {
    throw new Error(data.error || 'Could not upload photo');
  }

  return data;
}
