import { useMemo } from 'react';
import { Image, View } from 'react-native';
import { Canvas, Picture, Skia, SkImage, useImage } from '@shopify/react-native-skia';
import {
  BOTTLE_HEIGHT, BOTTLE_WIDTH, PREVIEW_WIDTH, STRAW_HEIGHT, STRAW_LEFT, STRAW_TOP, STRAW_WIDTH, drawBottle,
} from './drawBottle';

/** The tumbler with a finished print wrapped round it. */
export function Tumbler({ label, angle, height }: { label: SkImage | null; angle: number; height: number }) {
  const photo = useImage(require('../assets/tumbler.png'));
  const scale = height / BOTTLE_HEIGHT;
  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, BOTTLE_WIDTH * scale, height));
    canvas.scale(scale, scale);
    drawBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale, height]);

  return (
    <View style={{ width: PREVIEW_WIDTH * scale, height, position: 'relative' }} pointerEvents="none">
      <Canvas
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: BOTTLE_WIDTH * scale,
          height,
        }}
      >
        {picture && <Picture picture={picture} />}
      </Canvas>
      <Image
        source={require('../assets/straw.png')}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          left: STRAW_LEFT * scale,
          top: STRAW_TOP * scale,
          width: STRAW_WIDTH * scale,
          height: STRAW_HEIGHT * scale,
          transform: [{ rotate: '-5deg' }],
        }}
      />
    </View>
  );
}
