import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Canvas, Picture, Skia, SkImage, useImage } from '@shopify/react-native-skia';
import { BOTTLE_HEIGHT, BOTTLE_TOP, BOTTLE_WIDTH, PHOTO_HEIGHT, drawBottle } from './drawBottle';

/** The tumbler with a finished print wrapped round it. */
export function Tumbler({ label, angle, height }: { label: SkImage | null; angle: number; height: number }) {
  const photo = useImage(require('../assets/tumbler.png'));
  const scale = height / BOTTLE_HEIGHT;
  const strawWidth = 230 * scale;

  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, BOTTLE_WIDTH * scale, height));
    canvas.scale(scale, scale);
    drawBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale, height]);

  return (
    <View style={{ width: BOTTLE_WIDTH * scale, height, position: 'relative' }} pointerEvents="none">
      <Image
        source={require('../assets/straw.png')}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          right: -strawWidth / 2,
          top: BOTTLE_TOP * scale,
          width: strawWidth,
          height: PHOTO_HEIGHT * scale,
          transform: [{ rotate: '-5deg' }],
        }}
      />
      <Canvas style={StyleSheet.absoluteFill}>{picture && <Picture picture={picture} />}</Canvas>
    </View>
  );
}
