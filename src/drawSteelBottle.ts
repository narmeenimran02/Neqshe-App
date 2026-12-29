import type { Skia as SkiaApi, SkCanvas, SkImage, SkRuntimeEffect } from '@shopify/react-native-skia';

export const STEEL_BOTTLE_WIDTH = 480;
export const STEEL_BOTTLE_HEIGHT = 692;
export const STEEL_BOTTLE_RADIUS = 105;

const SHADER = `
uniform shader photo;
uniform shader label;
uniform float2 labelSize;
uniform float angle;

half4 main(float2 p) {
  half4 base = photo.eval(p);
  float t = clamp((p.y - 90.0) / 575.0, 0.0, 1.0);
  float left = mix(24.0, 18.0, t);
  float right = mix(226.0, 229.0, t);
  float r = (right - left) * 0.5;
  float dx = (p.x - left - r) / r;
  if (abs(dx) >= 1.0) return base;
  float facing = sqrt(1.0 - dx * dx);
  float bottom = 660.0 + 16.0 * facing;
  if (p.y < 90.0 || p.y > bottom) return base;
  float u = fract((asin(dx) + angle) / 6.2831853 + 0.5);
  float v = (p.y - 90.0) / (bottom - 90.0);
  half4 ink = label.eval(float2(u, v) * labelSize);
  float3 light = min(base.rgb / (max(base.a, 0.001) * 0.9), float3(1.0));
  return half4(ink.rgb * light * base.a, base.a);
}`;

let effect: SkRuntimeEffect | null = null;

export function drawSteelBottle(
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
  canvas.drawRect(Skia.XYWHRect(0, 0, STEEL_BOTTLE_WIDTH, STEEL_BOTTLE_HEIGHT), paint);
}
