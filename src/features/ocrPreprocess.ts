// Image clean-up before OCR. Works on raw RGBA pixels so it runs the same in the browser (canvas)
// and in the Node benchmark (scripts/benchmark-menus.cjs).

export type PreprocessMode = 'none' | 'contrast' | 'adaptive';
export type PreprocessResult = { inverted: boolean; stretched: boolean };

/**
 * contrast: grayscale, stretch the 1st–99th percentile to full range, and invert light-on-dark
 *   boards (chalkboards, dark signage) so text is always dark on light, which Tesseract expects.
 * adaptive: contrast + local (Bradley–Roth) thresholding, which survives uneven phone lighting.
 */
export function preprocessForOcr(data: Uint8ClampedArray, width: number, height: number, mode: PreprocessMode = 'contrast'): PreprocessResult {
  if (mode === 'none') return { inverted: false, stretched: false };
  const count = width * height;
  const gray = new Uint8ClampedArray(count);
  const histogram = new Uint32Array(256);
  for (let i = 0, p = 0; i < count; i++, p += 4) {
    const value = (data[p] * 299 + data[p + 1] * 587 + data[p + 2] * 114) / 1000;
    gray[i] = value;
    histogram[gray[i]]++;
  }
  const percentile = (fraction: number) => {
    const target = count * fraction;
    let seen = 0;
    for (let value = 0; value < 256; value++) { seen += histogram[value]; if (seen >= target) return value; }
    return 255;
  };
  const low = percentile(0.01), high = percentile(0.99), median = percentile(0.5);
  // Background dominates a menu, so a dark median means light text on a dark board.
  const inverted = median < 110;
  const stretched = high - low >= 24;
  const scale = stretched ? 255 / (high - low) : 1;
  for (let i = 0; i < count; i++) {
    let value = stretched ? (gray[i] - low) * scale : gray[i];
    if (inverted) value = 255 - value;
    gray[i] = value;
  }
  if (mode === 'adaptive') adaptiveThreshold(gray, width, height);
  for (let i = 0, p = 0; i < count; i++, p += 4) { data[p] = data[p + 1] = data[p + 2] = gray[i]; data[p + 3] = 255; }
  return { inverted, stretched };
}

// Bradley–Roth: a pixel is ink when it is clearly darker than the mean of its neighbourhood.
function adaptiveThreshold(gray: Uint8ClampedArray, width: number, height: number) {
  const integral = new Float64Array((width + 1) * (height + 1));
  for (let y = 1; y <= height; y++) {
    let row = 0;
    for (let x = 1; x <= width; x++) {
      row += gray[(y - 1) * width + (x - 1)];
      integral[y * (width + 1) + x] = integral[(y - 1) * (width + 1) + x] + row;
    }
  }
  const half = Math.max(8, Math.round(Math.max(width, height) / 32));
  const out = new Uint8ClampedArray(gray.length);
  for (let y = 0; y < height; y++) {
    const y0 = Math.max(0, y - half), y1 = Math.min(height, y + half + 1);
    for (let x = 0; x < width; x++) {
      const x0 = Math.max(0, x - half), x1 = Math.min(width, x + half + 1);
      const sum = integral[y1 * (width + 1) + x1] - integral[y0 * (width + 1) + x1] - integral[y1 * (width + 1) + x0] + integral[y0 * (width + 1) + x0];
      const mean = sum / ((x1 - x0) * (y1 - y0));
      out[y * width + x] = gray[y * width + x] < mean * 0.85 ? 0 : 255;
    }
  }
  gray.set(out);
}

/** Upscale factor so small menu text reaches the ~30 px glyph height Tesseract reads best. */
export function ocrUpscale(width: number, height: number): number {
  const longest = Math.max(width, height);
  return longest < 1000 ? 2 : longest < 1600 ? 1.5 : 1;
}
