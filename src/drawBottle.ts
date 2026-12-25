import type { Skia as SkiaApi, SkCanvas, SkFont, SkImage, SkRuntimeEffect } from '@shopify/react-native-skia';
import type { NameSlot } from './designs';

// Measurements taken from assets/tumbler.png, in photo pixels.
const PHOTO_WIDTH = 1350;
const PHOTO_HEIGHT = 2959;
const TOP = 170; // space above, so the tumbler sits lower
export const BOTTLE_WIDTH = PHOTO_WIDTH;
export const BOTTLE_HEIGHT = PHOTO_HEIGHT + TOP;
export const RADIUS = 388;

// Wraps the print round the body in the photo. The photo's own light and shade
// are multiplied onto the print; the lid, straw and base are left as they are.
const SHADER = `
uniform shader photo;
uniform shader label;
uniform float2 labelSize;
uniform float angle;

half4 main(float2 p) {
  half4 base = photo.eval(p);
  float t = clamp((p.y - 642.0) / 2120.0, 0.0, 1.0);
  float left = mix(289.0, 295.0, t);
  float right = mix(1075.0, 1071.0, t);
  float r = (right - left) * 0.5;
  float dx = (p.x - left - r) / r;
  if (abs(dx) >= 1.0) return base;
  float facing = sqrt(1.0 - dx * dx);
  float bottom = 2767.0 + 75.0 * facing;
  if (p.y < 642.0 || p.y > bottom) return base;
  float u = fract((asin(dx) + angle) / 6.2831853 + 0.5);
  float v = (p.y - 642.0) / (bottom - 642.0);
  half4 ink = label.eval(float2(u, v) * labelSize);
  // 0.89 is the brightest white on the blank tumbler.
  float3 light = min(base.rgb / (max(base.a, 0.001) * 0.89), float3(1.0));
  return half4(ink.rgb * light * base.a, base.a);
}`;

let effect: SkRuntimeEffect | null = null;

/** Draws the flat print: the artwork with the name on top. */
export function makeLabel(Skia: typeof SkiaApi, art: SkImage, slot?: NameSlot, name?: string, font?: SkFont): SkImage {
  const width = art.width();
  const height = art.height();
  const surface = Skia.Surface.Make(width, height)!;
  const canvas = surface.getCanvas();
  canvas.drawImage(art, 0, 0);

  if (slot && font && name) {
    const text = slot.capitals ? name.toUpperCase() : name;
    const textWidth = font.getGlyphWidths(font.getGlyphIDs(text)).reduce((sum, w) => sum + w, 0);
    if (textWidth > 0) {
      const scale = Math.min((slot.length * width) / textWidth, (slot.height * width) / font.getSize());
      const { ascent, descent } = font.getMetrics();
      const paint = Skia.Paint();
      paint.setAntiAlias(true);
      paint.setColor(Skia.Color(slot.color));
      canvas.save();
      canvas.translate(slot.x * width, slot.y * height);
      if (slot.sideways) canvas.rotate(-90, 0, 0);
      canvas.scale(scale, scale);
      canvas.drawText(text, -textWidth / 2, -(ascent + descent) / 2, paint, font);
      canvas.restore();
    }
  }

  surface.flush();
  const snapshot = surface.makeImageSnapshot();
  const label = snapshot.makeNonTextureImage()!;
  // Free the drawing surface at once; the slider makes many prints in quick succession.
  snapshot.dispose();
  surface.dispose();
  return label;
}

/** Draws the tumbler with the print wrapped round it, turned to the given angle (radians). */
export function drawBottle(Skia: typeof SkiaApi, canvas: SkCanvas, photo: SkImage, label: SkImage, angle: number) {
  effect ??= Skia.RuntimeEffect.Make(SHADER)!;
  const photoShader = photo.makeShaderOptions(0 /* clamp */, 0, 1 /* linear */, 0 /* no mipmap */);
  const labelShader = label.makeShaderOptions(1 /* repeat */, 0 /* clamp */, 1, 0);
  const paint = Skia.Paint();
  paint.setShader(effect.makeShaderWithChildren([label.width(), label.height(), angle], [photoShader, labelShader]));
  canvas.save();
  canvas.translate(0, TOP);
  canvas.drawRect(Skia.XYWHRect(0, 0, PHOTO_WIDTH, PHOTO_HEIGHT), paint);
  canvas.restore();
}
