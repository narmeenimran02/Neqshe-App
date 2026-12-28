import { useMemo } from 'react';
import { View } from 'react-native';
import { Canvas, Picture, Skia, SkImage, useImage } from '@shopify/react-native-skia';
import { drawWaterBottle, WATER_BOTTLE_HEIGHT, WATER_BOTTLE_WIDTH } from './drawKidsBottle';

export function BottlePreview({ label, angle, height }: { label: SkImage | null; angle: number; height: number }) {
  const photo = useImage(require('../assets/kids-bottle.png'));
  const scale = height / WATER_BOTTLE_HEIGHT;
  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, WATER_BOTTLE_WIDTH * scale, height));
    canvas.scale(scale, scale);
    drawWaterBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale, height]);

  return (
    <View style={{ width: WATER_BOTTLE_WIDTH * scale, height }}>
      <Canvas style={{ width: WATER_BOTTLE_WIDTH * scale, height }}>
        {picture && <Picture picture={picture} />}
      </Canvas>
    </View>
  );
}
