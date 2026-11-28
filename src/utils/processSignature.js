export const DEFAULT_SIGNATURE_OPTIONS = {
  removeBg: false,
  bgThreshold: 215,
  rotation: 0,
  inkColor: 'original',
};

export const SIGNATURE_COLOR_PRESETS = [
  { label: 'Original', value: 'original' },
  { label: 'Ink Black', value: '#0f172a' },
  { label: 'Royal Blue', value: '#1d4ed8' },
  { label: 'Navy', value: '#1e3a8a' },
  { label: 'Gold Foil', value: '#d4af37' },
  { label: 'Pure White', value: '#ffffff' },
];

function hexToRgb(hex) {
  let clean = (hex || '#0f172a').replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 15, g: 23, b: 42 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Downscales large uploaded signature images so localStorage stays lean and processing is instant.
 */
export async function normalizeUploadedSignature(dataUrl, maxDim = 900) {
  const img = await loadImage(dataUrl);
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/png');
}

/**
 * Processes an uploaded signature image with:
 * - Background removal (luminance + paper-whiteness alpha feathering + auto-trim)
 * - Arbitrary rotation (-180..180 deg) with full bounding box
 * - Ink color replacement / tinting
 */
export async function processSignatureImage(originalDataUrl, options = {}) {
  if (!originalDataUrl) return '';

  const {
    removeBg = false,
    bgThreshold = 215,
    rotation = 0,
    inkColor = 'original',
  } = { ...DEFAULT_SIGNATURE_OPTIONS, ...options };

  const img = await loadImage(originalDataUrl);
  const srcWidth = img.width || 1;
  const srcHeight = img.height || 1;

  // Step 1: Pixel processing on source dimensions
  const workCanvas = document.createElement('canvas');
  workCanvas.width = srcWidth;
  workCanvas.height = srcHeight;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  workCtx.drawImage(img, 0, 0, srcWidth, srcHeight);

  const shouldModifyPixels = removeBg || (inkColor && inkColor !== 'original');
  if (shouldModifyPixels) {
    const imgData = workCtx.getImageData(0, 0, srcWidth, srcHeight);
    const data = imgData.data;
    const targetRgb = inkColor && inkColor !== 'original' ? hexToRgb(inkColor) : null;
    const featherRange = 36;
    const lowCut = Math.max(0, bgThreshold - featherRange);

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      let a = data[i + 3];

      if (a === 0) continue;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const minChannel = Math.min(r, g, b);
      // Use a blend of luminance and min-channel so colored backgrounds (like light blue paper) or white paper clean up evenly
      const whiteness = (lum + minChannel) / 2;

      if (removeBg) {
        if (whiteness >= bgThreshold) {
          a = 0;
        } else if (whiteness > lowCut) {
          const factor = (bgThreshold - whiteness) / (bgThreshold - lowCut);
          a = Math.round(a * Math.max(0, Math.min(1, factor)));
        }
      }

      if (a > 0 && targetRgb) {
        if (removeBg || data[i + 3] < 250) {
          // Pure stroke recolor preserving anti-aliased alpha
          data[i] = targetRgb.r;
          data[i + 1] = targetRgb.g;
          data[i + 2] = targetRgb.b;
        } else {
          // Background removal is off on an opaque image: tint dark ink pixels toward target color while keeping light paper light
          const inkStrength = Math.max(0, Math.min(1, (245 - lum) / 180));
          data[i] = Math.round(r * (1 - inkStrength) + targetRgb.r * inkStrength);
          data[i + 1] = Math.round(g * (1 - inkStrength) + targetRgb.g * inkStrength);
          data[i + 2] = Math.round(b * (1 - inkStrength) + targetRgb.b * inkStrength);
        }
      }

      data[i + 3] = a;
    }

    workCtx.putImageData(imgData, 0, 0);
  }

  // Step 2: Rotate without clipping
  const angleRad = (rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angleRad));
  const sin = Math.abs(Math.sin(angleRad));
  const rotWidth = Math.max(1, Math.ceil(srcWidth * cos + srcHeight * sin));
  const rotHeight = Math.max(1, Math.ceil(srcWidth * sin + srcHeight * cos));

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotWidth;
  rotCanvas.height = rotHeight;
  const rotCtx = rotCanvas.getContext('2d', { willReadFrequently: true });
  rotCtx.translate(rotWidth / 2, rotHeight / 2);
  rotCtx.rotate(angleRad);
  rotCtx.drawImage(workCanvas, -srcWidth / 2, -srcHeight / 2);

  // Step 3: Trim transparent edges when background removal is active so the signature fills its slot nicely
  if (removeBg) {
    const rotData = rotCtx.getImageData(0, 0, rotWidth, rotHeight).data;
    let minX = rotWidth;
    let minY = rotHeight;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < rotHeight; y++) {
      for (let x = 0; x < rotWidth; x++) {
        const alpha = rotData[(y * rotWidth + x) * 4 + 3];
        if (alpha > 8) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX >= minX && maxY >= minY) {
      const pad = 6;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(rotWidth - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(rotHeight - sy, maxY - minY + 1 + pad * 2);

      const trimCanvas = document.createElement('canvas');
      trimCanvas.width = sw;
      trimCanvas.height = sh;
      const trimCtx = trimCanvas.getContext('2d');
      trimCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      return trimCanvas.toDataURL('image/png');
    }
  }

  return rotCanvas.toDataURL('image/png');
}
