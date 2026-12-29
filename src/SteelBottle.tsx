import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image, PanResponder, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { Skia, useImage } from '@shopify/react-native-skia';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bouncy, Enter } from './motion';
import { BuyButton } from './BuyButton';
import { COLORS, SERIF } from './theme';
import { SLIM_BOTTLE_DESIGNS, STEEL_BOTTLE_DESIGNS } from './designs';
import { makeLabel } from './drawBottle';
import { useSpin } from './useSpin';
import { SteelBottlePreview } from './SteelBottlePreview';
import { STEEL_BOTTLE_HEIGHT, STEEL_BOTTLE_RADIUS, STEEL_BOTTLE_WIDTH } from './drawSteelBottle';
import { SlimBottlePreview } from './SlimBottlePreview';
import { SLIM_BOTTLE_HEIGHT, SLIM_BOTTLE_RADIUS, SLIM_BOTTLE_WIDTH } from './drawSlimBottle';
import type { BottleProduct } from './products';

const BOTTLE_OPTIONS: { product: BottleProduct; title: string }[] = [
  { product: 'steel-bottle', title: 'Steel Bottle' },
  { product: 'slim-bottle', title: 'Slim Bottle' },
];

export function BottleCatalog({
  onBack,
  onSelect,
}: {
  onBack: () => void;
  onSelect: (product: BottleProduct) => void;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Bouncy onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← Products</Text>
      </Bouncy>
      <Text style={styles.title}>Choose a bottle</Text>
      {BOTTLE_OPTIONS.map(({ product, title }) => (
        <Enter key={product} dy={28}>
          <Bouncy onPress={() => onSelect(product)} style={styles.card}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardNote}>View bottle  →</Text>
          </Bouncy>
        </Enter>
      ))}
    </SafeAreaView>
  );
}

export function BottleStudio({
  active,
  bottle,
  onBack,
}: {
  active: boolean;
  bottle: BottleProduct;
  onBack: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const isSlimBottle = bottle === 'slim-bottle';
  const designs = isSlimBottle ? SLIM_BOTTLE_DESIGNS : STEEL_BOTTLE_DESIGNS;
  const previewWidth = isSlimBottle ? SLIM_BOTTLE_WIDTH : STEEL_BOTTLE_WIDTH;
  const previewHeight = isSlimBottle ? SLIM_BOTTLE_HEIGHT : STEEL_BOTTLE_HEIGHT;
  const previewRadius = isSlimBottle ? SLIM_BOTTLE_RADIUS : STEEL_BOTTLE_RADIUS;
  const title = isSlimBottle ? 'Slim Bottle' : 'Steel Bottle';
  const direction = isSlimBottle ? 1 : -1;
  const [design, setDesign] = useState(designs[0]);
  const { angle, setAngle, hold } = useSpin(active);
  const art = useImage(design.art);
  const label = useMemo(() => (art ? makeLabel(Skia, art) : null), [art]);
  const scale = Math.min((width - 40) / previewWidth, (height * 0.55) / previewHeight);
  const angleRef = useRef(angle);
  const startAngle = useRef(0);
  const scaleRef = useRef(scale);
  useEffect(() => {
    angleRef.current = angle;
    scaleRef.current = scale;
  }, [angle, scale]);
  const [drag, setDrag] = useState<ReturnType<typeof PanResponder.create> | null>(null);
  useEffect(() => {
    setDrag(PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        hold();
        startAngle.current = angleRef.current;
      },
      onPanResponderRelease: () => hold(1500),
      onPanResponderTerminate: () => hold(1500),
      onPanResponderMove: (_, gesture) =>
        setAngle(startAngle.current - (gesture.dx * direction) / (previewRadius * scaleRef.current)),
    }));
  }, [direction, hold, previewRadius, setAngle]);

  useEffect(() => () => label?.dispose(), [label]);

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.studio} keyboardShouldPersistTaps="handled">
        <Bouncy onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>← {title}</Text>
        </Bouncy>
        <Text style={styles.title}>Choose a {title.toLowerCase()} design</Text>
        <View
          {...drag?.panHandlers}
          accessible
          accessibilityLabel={`${title} preview, ${design.title} design. Drag sideways to turn.`}
          style={{ width: previewWidth * scale, height: previewHeight * scale, alignSelf: 'center' }}
        >
          {isSlimBottle ? (
            <SlimBottlePreview label={label} angle={angle * direction} height={previewHeight * scale} />
          ) : (
            <SteelBottlePreview label={label} angle={angle * direction} height={previewHeight * scale} />
          )}
        </View>
        <Text style={styles.hint}>Drag to turn the bottle</Text>
        <Text style={styles.designTitle}>Design · <Text style={styles.chosen}>{design.title}</Text></Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.designs}>
          {STEEL_BOTTLE_DESIGNS.map((item) => (
            <Bouncy
              key={item.id}
              onPress={() => {
                setDesign(item);
                setAngle(0);
                hold(2000);
              }}
              accessibilityLabel={item.title}
              accessibilityState={{ selected: item.id === design.id }}
              style={[styles.thumb, item.id === design.id && styles.selected]}
            >
              <Image source={item.art} style={styles.thumbImage} />
            </Bouncy>
          ))}
        </ScrollView>
        <BuyButton
          order={{ designId: design.id, name: '', font: 'Original', product: bottle }}
          onNameConfirmed={() => {}}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream, padding: 24, gap: 18 },
  fill: { flex: 1, backgroundColor: COLORS.cream },
  studio: { flexGrow: 1, padding: 20, gap: 12 },
  back: { alignSelf: 'flex-start', paddingVertical: 8 },
  backText: { color: COLORS.green, fontSize: 15, fontWeight: '600' },
  title: { fontFamily: SERIF, fontSize: 36, textAlign: 'center', color: COLORS.ink },
  card: { minHeight: 128, padding: 24, borderRadius: 20, justifyContent: 'flex-end', backgroundColor: COLORS.green },
  cardTitle: { fontFamily: SERIF, fontSize: 32, color: COLORS.cream },
  cardNote: { color: COLORS.cream, fontSize: 14 },
  designTitle: { fontSize: 16, fontWeight: '600', color: COLORS.ink, marginTop: 4 },
  chosen: { color: COLORS.muted, fontWeight: '400' },
  hint: { textAlign: 'center', color: COLORS.muted },
  designs: { gap: 8 },
  thumb: { borderRadius: 12, borderWidth: 3, borderColor: 'transparent', padding: 2 },
  thumbImage: { width: 72, height: 62, borderRadius: 8 },
  selected: { borderColor: COLORS.green },
});
