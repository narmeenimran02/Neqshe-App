import type { Skia as SkiaApi, SkCanvas, SkImage, SkRuntimeEffect } from '@shopify/react-native-skia';

export const SLIM_BOTTLE_WIDTH = 718;
export const SLIM_BOTTLE_HEIGHT = 1855;
export const SLIM_BOTTLE_RADIUS = 245;

const SHADER = `
uniform shader photo;
uniform shader label;
uniform float2 labelSize;
uniform float angle;

half4 main(float2 p) {
  half4 base = photo.eval(p);
  float shoulder = clamp((p.y - 250.0) / 250.0, 0.0, 1.0);
  float lower = clamp((p.y - 250.0) / 400.0, 0.0, 1.0);
  float left = mix(180.0, 62.0, shoulder);
  float right = mix(442.0, 558.0, lower);
  float r = (right - left) * 0.5;
  float dx = (p.x - left - r) / r;
  if (abs(dx) >= 1.0 || p.y < 250.0) return base;
  float facing = sqrt(1.0 - dx * dx);
  float bottom = 1798.0 + 27.0 * facing;
  if (p.y > bottom || base.a < 0.08) return base;
  float3 source = base.rgb / max(base.a, 0.001);
  float luminance = dot(source, float3(0.299, 0.587, 0.114));
  if (luminance < 0.22) return base;
  float u = fract((asin(dx) + angle) / 6.2831853 + 0.5);
  float v = (p.y - 250.0) / (bottom - 250.0);
  half4 ink = label.eval(float2(u, v) * labelSize);
  float3 light = min(source / 0.9, float3(1.0));
  return half4(ink.rgb * light * base.a, base.a);
}`;

let effect: SkRuntimeEffect | null = null;

export function drawSlimBottle(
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
  canvas.drawRect(Skia.XYWHRect(0, 0, SLIM_BOTTLE_WIDTH, SLIM_BOTTLE_HEIGHT), paint);
}
