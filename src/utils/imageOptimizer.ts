const MAX_DIMENSION = 1400;
const JPEG_QUALITY = 0.82;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;

export interface OptimizedImageResult {
  dataUrl: string;
  aspect: 'tall' | 'square' | 'wide';
  width: number;
  height: number;
}

export async function optimizeUploadedImage(file: File): Promise<OptimizedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (JPG, PNG, WebP, or HEIC).');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('This image is over 25 MB. Please choose a smaller photo.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('This image format could not be decoded on your device.'));
    element.src = rawDataUrl;
  });

  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  let targetW = origW;
  let targetH = origH;

  if (origW > MAX_DIMENSION || origH > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / origW, MAX_DIMENSION / origH);
    targetW = Math.round(origW * scale);
    targetH = Math.round(origH * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to process image in this browser.');
  }

  const preserveAlpha = file.type === 'image/png' || file.type === 'image/webp';
  if (!preserveAlpha) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = preserveAlpha
    ? canvas.toDataURL('image/webp', 0.85)
    : canvas.toDataURL('image/jpeg', JPEG_QUALITY);

  const ratio = targetW / targetH;
  const aspect: 'tall' | 'square' | 'wide' = ratio < 0.86 ? 'tall' : ratio > 1.2 ? 'wide' : 'square';

  return { dataUrl, aspect, width: targetW, height: targetH };
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
