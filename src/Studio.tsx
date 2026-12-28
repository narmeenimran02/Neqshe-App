import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Image, PanResponder, ScrollView,
  StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { Skia, useImage } from '@shopify/react-native-skia';
import { BOTTLE_DESIGNS, DESIGNS } from './designs';
import { BOTTLE_HEIGHT, PREVIEW_WIDTH, RADIUS, makeLabel } from './drawBottle';
import { BottlePreview } from './BottlePreview';
import { WATER_BOTTLE_HEIGHT, WATER_BOTTLE_RADIUS, WATER_BOTTLE_WIDTH } from './drawKidsBottle';
import { COLORS, SERIF } from './theme';
import { useSpin } from './useSpin';
import { Bouncy } from './motion';
import { BuyButton } from './BuyButton';
import { Tumbler } from './Tumbler';
import { ProductType } from './products';

type Props = {
  active: boolean;
  onBack: () => void;
  product: ProductType;
};

export function Studio({ active, onBack, product }: Props) {
  const isBottle = product === 'bottle';
  const catalogue = isBottle ? BOTTLE_DESIGNS : DESIGNS;
  const previewWidth = isBottle ? WATER_BOTTLE_WIDTH : PREVIEW_WIDTH;
  const previewHeight = isBottle ? WATER_BOTTLE_HEIGHT : BOTTLE_HEIGHT;
  const radius = isBottle ? WATER_BOTTLE_RADIUS : RADIUS;
  const [design, setDesign] = useState(catalogue[0]);
  // Keeps turning; pauses while the customer drags.
  const { angle, setAngle, hold } = useSpin(active);
  const art = useImage(design.art);

  // The tumbler gives a small bounce when its design or lettering changes.
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    pop.setValue(0.93);
    Animated.spring(pop, { toValue: 1, speed: 14, bounciness: 12, useNativeDriver: true }).start();
  }, [design, pop]);



  const { width, height } = useWindowDimensions();
  const scale = Math.min((width - 40) / previewWidth, (height * 0.56) / previewHeight);

  const angleRef = useRef(angle);
  angleRef.current = angle;
  const startAngle = useRef(0);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
  const radiusRef = useRef(radius);
  radiusRef.current = radius;
  const drag = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        hold();
        startAngle.current = angleRef.current;
      },
      onPanResponderRelease: () => hold(1500),
      onPanResponderTerminate: () => hold(1500),
      onPanResponderMove: (_, g) => setAngle(startAngle.current - g.dx / (radiusRef.current * scaleRef.current)),
    }),
  ).current;

  const label = useMemo(
    () => (art ? makeLabel(Skia, art) : null),
    [art],
  );

  // Release each print once it has been replaced.
  useEffect(() => () => label?.dispose(), [label]);

  return (
    <View style={styles.fill}>
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <Bouncy onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>← Products</Text>
        </Bouncy>
      </View>
      <Text style={styles.title}>Choose a {product} design</Text>

      <Animated.View
        {...drag.panHandlers}
        accessible
        accessibilityLabel={`${product} preview, ${design.title} design. Drag sideways to turn.`}
        style={{ width: previewWidth * scale, height: previewHeight * scale, alignSelf: 'center', transform: [{ scale: pop }] }}
      >
        {isBottle
          ? <BottlePreview label={label} angle={angle} height={previewHeight * scale} />
          : <Tumbler label={label} angle={angle} height={previewHeight * scale} />}
      </Animated.View>
      <Text style={styles.hint}>Drag to turn the {product}</Text>

      <Text style={styles.heading}>Design · <Text style={styles.chosen}>{design.title}</Text></Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.designs}>
        {catalogue.map((d) => (
          <Bouncy
            key={d.id}
            onPress={() => {
              setDesign(d);
              setAngle(0);
              hold(2000);
            }}
            accessibilityLabel={d.title}
            accessibilityState={{ selected: d.id === design.id }}
            style={[styles.thumb, d.id === design.id && styles.selected]}
          >
            <Image source={d.art} style={styles.thumbImage} />
          </Bouncy>
        ))}
      </ScrollView>

      <BuyButton
        order={{ designId: design.id, name: '', font: 'Original', product }}
        onNameConfirmed={() => {}}
      />
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 20, gap: 10 },
  title: { fontFamily: SERIF, fontSize: 36, textAlign: 'center', color: COLORS.ink },
  back: { paddingVertical: 8 },
  fill: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  chosen: { fontWeight: '400', color: COLORS.muted },
  share: { borderWidth: 1.5, borderColor: COLORS.green, borderRadius: 30, paddingHorizontal: 22, paddingVertical: 14 },
  shareText: { color: COLORS.green, fontSize: 16, fontWeight: '600' },
  bar: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingVertical: 10, borderTopWidth: 1, borderTopColor: COLORS.sand },
  save: { backgroundColor: COLORS.green, borderRadius: 30, paddingVertical: 15, alignItems: 'center' },
  saveOff: { backgroundColor: COLORS.sand },
  saveText: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
  saveTextOff: { color: COLORS.muted },
  backText: { color: COLORS.green, fontSize: 15, fontWeight: '600' },
  hint: { textAlign: 'center', color: '#777' },
  heading: { fontSize: 16, fontWeight: '600', marginTop: 8, color: '#222' },
  input: { borderWidth: 1, borderColor: '#CCC', borderRadius: 10, padding: 12, fontSize: 18, backgroundColor: '#FFF', color: '#222' },
  warning: { color: '#A33' },
  designs: { gap: 8 },
  thumb: { borderRadius: 12, borderWidth: 3, borderColor: 'transparent', padding: 2 },
  thumbImage: { width: 72, height: 62, borderRadius: 8 },
  fonts: { gap: 8 },
  chip: { paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 22, borderWidth: 2, borderColor: '#DDD' },
  selected: { borderColor: COLORS.green },
  fontSample: { fontSize: 16, color: '#222' },
});
