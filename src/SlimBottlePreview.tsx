import { useMemo } from 'react';
import { View } from 'react-native';
import { Canvas, Picture, Skia, SkImage, useImage } from '@shopify/react-native-skia';
import { drawSlimBottle, SLIM_BOTTLE_HEIGHT, SLIM_BOTTLE_WIDTH } from './drawSlimBottle';

export function SlimBottlePreview({
  label,
  angle,
  height,
}: {
  label: SkImage | null;
  angle: number;
  height: number;
}) {
  const photo = useImage(require('../assets/slim-bottle.png'));
  const scale = height / SLIM_BOTTLE_HEIGHT;
  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, SLIM_BOTTLE_WIDTH * scale, height));
    canvas.scale(scale, scale);
    drawSlimBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale, height]);

  return (
    <View style={{ width: SLIM_BOTTLE_WIDTH * scale, height }} pointerEvents="none">
      <Canvas style={{ width: SLIM_BOTTLE_WIDTH * scale, height }}>
        {picture && <Picture picture={picture} />}
      </Canvas>
    </View>
  );
}
