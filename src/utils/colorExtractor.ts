/**
 * Utility to extract dominant vibrant brand color directly from company logo images.
 */

export function extractColorFromImage(imageUrl: string): Promise<{ primaryColor: string; accentColor: string; tintBg: string }> {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve({ primaryColor: '#0f2b5c', accentColor: '#2563eb', tintBg: '#eff6ff' }); // Corporate Navy/Blue
      return;
    }

    const img = new Image();
    img.crossOrigin = 'Anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ primaryColor: '#0f2b5c', accentColor: '#2563eb', tintBg: '#eff6ff' });
          return;
        }

        const width = 60;
        const height = 60;
        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        const colorCounts: Record<string, { count: number; r: number; g: number; b: number }> = {};

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          // Skip transparent pixels
          if (a < 128) continue;

          // Skip near-white (backgrounds) and near-black (text/borders)
          const brightness = (r + g + b) / 3;
          if (brightness > 235 || brightness < 20) continue;

          // Saturation filter to prioritize vibrant logo colors
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const saturation = max === 0 ? 0 : (max - min) / max;

          // Quantize color into buckets
          const qr = Math.floor(r / 16) * 16;
          const qg = Math.floor(g / 16) * 16;
          const qb = Math.floor(b / 16) * 16;
          const key = `${qr},${qg},${qb}`;

          if (!colorCounts[key]) {
            colorCounts[key] = { count: 0, r, g, b };
          }
          // Weight saturation heavily so vibrant brand marks win over muted background shapes
          colorCounts[key].count += 1 + saturation * 4;
        }

        let bestColor = { r: 15, g: 43, b: 92 }; // Default rich navy blue
        let maxWeight = 0;

        Object.values(colorCounts).forEach((item) => {
          if (item.count > maxWeight) {
            maxWeight = item.count;
            bestColor = { r: item.r, g: item.g, b: item.b };
          }
        });

        const toHex = (c: number) => Math.min(255, Math.max(0, Math.round(c))).toString(16).padStart(2, '0');
        const primaryHex = `#${toHex(bestColor.r)}${toHex(bestColor.g)}${toHex(bestColor.b)}`;

        // Lighter accent color
        const accentR = Math.min(255, Math.round(bestColor.r + (255 - bestColor.r) * 0.40));
        const accentG = Math.min(255, Math.round(bestColor.g + (255 - bestColor.g) * 0.40));
        const accentB = Math.min(255, Math.round(bestColor.b + (255 - bestColor.b) * 0.40));
        const accentHex = `#${toHex(accentR)}${toHex(accentG)}${toHex(accentB)}`;

        // Very soft tint background
        const tintR = Math.min(255, Math.round(bestColor.r + (255 - bestColor.r) * 0.92));
        const tintG = Math.min(255, Math.round(bestColor.g + (255 - bestColor.g) * 0.92));
        const tintB = Math.min(255, Math.round(bestColor.b + (255 - bestColor.b) * 0.92));
        const tintHex = `#${toHex(tintR)}${toHex(tintG)}${toHex(tintB)}`;

        resolve({ primaryColor: primaryHex, accentColor: accentHex, tintBg: tintHex });
      } catch (err) {
        resolve({ primaryColor: '#0f2b5c', accentColor: '#2563eb', tintBg: '#eff6ff' });
      }
    };

    img.onerror = () => {
      resolve({ primaryColor: '#0f2b5c', accentColor: '#2563eb', tintBg: '#eff6ff' });
    };

    img.src = imageUrl;
  });
}
