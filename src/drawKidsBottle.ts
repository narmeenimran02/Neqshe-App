import type { Skia as SkiaApi, SkCanvas, SkImage, SkRuntimeEffect } from '@shopify/react-native-skia';

export const WATER_BOTTLE_WIDTH = 768;
export const WATER_BOTTLE_HEIGHT = 1194;
export const WATER_BOTTLE_RADIUS = 270;

const SHADER = `
uniform shader photo;
uniform shader label;
uniform float2 labelSize;
uniform float angle;

half4 main(float2 p) {
  half4 base = photo.eval(p);
  float t = clamp((p.y - 500.0) / 610.0, 0.0, 1.0);
  float left = mix(112.0, 145.0, t);
  float right = mix(656.0, 623.0, t);
  float r = (right - left) * 0.5;
  float dx = (p.x - left - r) / r;
  if (abs(dx) >= 1.0) return base;
  float facing = sqrt(1.0 - dx * dx);
  float bottom = 1110.0 + 65.0 * facing;
  if (p.y < 500.0 || p.y > bottom) return base;
  float u = fract((asin(dx) + angle) / 6.2831853 + 0.5);
  float v = (p.y - 500.0) / (bottom - 500.0);
  half4 ink = label.eval(float2(u, v) * labelSize);
  float3 light = min(base.rgb / (max(base.a, 0.001) * 0.89), float3(1.0));
  return half4(ink.rgb * light * base.a, base.a);
}`;

let effect: SkRuntimeEffect | null = null;

export function drawWaterBottle(
  Skia: typeof SkiaApi,
  canvas: SkCanvas,
  photo: SkImage,
  label: SkImage,
  angle: number,
) {
  effect ??= Skia.RuntimeEffect.Make(SHADER)!;
  const photoShader = photo.makeShaderOptions(0, 0, 1, 0);
  const labelShader = label.makeShaderOptions(1, 0, 1, 0);
  const paint = Skia.Paint();
  paint.setShader(effect.makeShaderWithChildren([label.width(), label.height(), angle], [photoShader, labelShader]));
  canvas.drawRect(Skia.XYWHRect(0, 0, WATER_BOTTLE_WIDTH, WATER_BOTTLE_HEIGHT), paint);
}
