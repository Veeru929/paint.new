export type ColorAdjustments = { brightness: number; contrast: number; saturation: number };

const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

/** Returns adjusted pixels without mutating the source image. */
export function adjustImageData(source: ImageData, settings: ColorAdjustments): ImageData {
  const out = new ImageData(source.width, source.height);
  const brightness = Math.max(-100, Math.min(100, settings.brightness)) * 2.55;
  const contrast = Math.max(-100, Math.min(100, settings.contrast));
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  const saturation = Math.max(0, Math.min(200, settings.saturation)) / 100;
  for (let i = 0; i < source.data.length; i += 4) {
    const r = factor * (source.data[i] - 128) + 128 + brightness;
    const g = factor * (source.data[i + 1] - 128) + 128 + brightness;
    const b = factor * (source.data[i + 2] - 128) + 128 + brightness;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    out.data[i] = clamp(luminance + (r - luminance) * saturation);
    out.data[i + 1] = clamp(luminance + (g - luminance) * saturation);
    out.data[i + 2] = clamp(luminance + (b - luminance) * saturation);
    out.data[i + 3] = source.data[i + 3];
  }
  return out;
}
