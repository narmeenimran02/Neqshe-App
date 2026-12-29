import { useMemo } from 'react';
import { View } from 'react-native';
import { Canvas, Picture, Skia, SkImage, useImage } from '@shopify/react-native-skia';
import { drawSteelBottle, STEEL_BOTTLE_HEIGHT, STEEL_BOTTLE_WIDTH } from './drawSteelBottle';

export function SteelBottlePreview({
  label,
  angle,
  height,
}: {
  label: SkImage | null;
  angle: number;
  height: number;
}) {
  const photo = useImage(require('../assets/steel-bottle.png'));
  const scale = height / STEEL_BOTTLE_HEIGHT;
  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, STEEL_BOTTLE_WIDTH * scale, height));
    canvas.scale(scale, scale);
    drawSteelBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale, height]);

  return (
    <View style={{ width: STEEL_BOTTLE_WIDTH * scale, height }} pointerEvents="none">
      <Canvas style={{ width: STEEL_BOTTLE_WIDTH * scale, height }}>
        {picture && <Picture picture={picture} />}
      </Canvas>
    </View>
  );
}
