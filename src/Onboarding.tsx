import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skia, useFont, useImage } from '@shopify/react-native-skia';
import { DESIGNS, NAME_FONTS } from './designs';
import { makeLabel } from './drawBottle';
import { Bouncy, tap } from './motion';
import { COLORS, SERIF, SERIF_ITALIC } from './theme';
import { Tumbler } from './Tumbler';
import { useSpin } from './useSpin';

// Change the designs and quotes shown in the introduction here.
const SLIDES = [
  { design: 'sarah-flowers', quote: 'Little things that feel like home.' },
  { design: 'pauline', quote: 'A gentle reminder, with every sip.' },
  { design: 'aliyah', quote: 'Their name. Their favourite cup.' },
  { design: 'sarah-banner', quote: 'Made by hand, made to be treasured.' },
];
const SPLASH_MS = 3000;
const SLIDE_MS = 3500;

export function Splash({ onStart }: { onStart: () => void }) {
  const intro = useRef(new Animated.Value(0)).current;
  const button = useRef(new Animated.Value(0)).current;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Animated.timing(intro, { toValue: 1, duration: 1200, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      setReady(true);
      Animated.timing(button, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    }, SPLASH_MS);
    return () => clearTimeout(timer);
  }, [intro, button]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: COLORS.green }]}>
      <StatusBar style="light" />
      <Animated.View style={[styles.middle, { opacity: intro }]}>
        <Text style={styles.brand}>NeqShe</Text>
        <View style={styles.rule} />
        <Text style={styles.tagline}>YOUR IDEA, YOUR PRODUCT</Text>
      </Animated.View>
      <Animated.View style={{ opacity: button }}>
        <Bouncy disabled={!ready} onPress={onStart} style={[styles.button, { backgroundColor: COLORS.cream }]}>
          <Text style={[styles.buttonText, { color: COLORS.green }]}>Get started</Text>
        </Bouncy>
      </Animated.View>
    </SafeAreaView>
  );
}

function SlideTumbler({ id, height }: { id: string; height: number }) {
  const design = DESIGNS.find((d) => d.id === id)!;
  const slot = design.name;
  const art = useImage(design.art);
  const font = useFont(NAME_FONTS[slot?.font ?? 'Modern'], 100);
  const label = useMemo(
    () => (art && font ? makeLabel(Skia, art, slot, slot?.sample, font) : null),
    [art, slot, font],
  );
  const { angle } = useSpin();
  // Start just before the name, so it turns into view.
  const start = slot ? (slot.x - 0.5) * 2 * Math.PI - 1 : 0;
  return <Tumbler label={label} angle={start + angle} height={height} />;
}

export function Showcase({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const shown = useRef(new Animated.Value(0)).current;
  const leaving = useRef(false);
  const { width, height } = useWindowDimensions();
  const last = index === SLIDES.length - 1;

  const next = useCallback(() => {
    if (leaving.current) return;
    if (last) return onDone();
    leaving.current = true;
    Animated.timing(shown, { toValue: 2, duration: 350, useNativeDriver: true }).start(() => {
      shown.setValue(0);
      setIndex((i) => i + 1);
    });
  }, [last, onDone, shown]);

  // Swipe left or tap for the next one, swipe right to go back.
  const gesture = useRef({ next, index });
  gesture.current = { next, index };
  const swipe = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (_, g) => {
        tap();
        if (g.dx <= 50) return gesture.current.next();
        if (gesture.current.index > 0 && !leaving.current) {
          shown.setValue(0);
          setIndex((i) => i - 1);
        }
      },
    }),
  ).current;

  // Slide in from the right, then move on by itself (except on the last one).
  useEffect(() => {
    leaving.current = false;
    Animated.timing(shown, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    if (last) return;
    const timer = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index, last, next, shown]);

  const move = {
    opacity: shown.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
    transform: [{ translateX: shown.interpolate({ inputRange: [0, 1, 2], outputRange: [width * 0.3, 0, -width * 0.3] }) }],
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Pressable onPress={onDone} accessibilityRole="button" style={styles.skip}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>
      <View style={styles.middle} {...swipe.panHandlers}>
        <Animated.View style={[styles.slide, move]}>
          <SlideTumbler key={SLIDES[index].design} id={SLIDES[index].design} height={height * 0.55} />
          <Text style={styles.quote}>“{SLIDES[index].quote}”</Text>
        </Animated.View>
      </View>
      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <View key={s.design} style={[styles.dot, i === index && styles.dotOn]} />
        ))}
      </View>
      <Bouncy onPress={next} style={styles.button}>
        <Text style={styles.buttonText}>{last ? 'Choose your product' : 'Next'}</Text>
      </Bouncy>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream, padding: 24 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  brand: { fontFamily: SERIF, fontSize: 72, color: COLORS.cream },
  rule: { width: 56, height: 1, backgroundColor: COLORS.cream, opacity: 0.5, marginVertical: 16 },
  tagline: { color: COLORS.cream, fontSize: 12, letterSpacing: 4, opacity: 0.85 },
  button: { backgroundColor: COLORS.green, borderRadius: 30, paddingVertical: 17, alignItems: 'center' },
  buttonText: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
  skip: { alignSelf: 'flex-end', padding: 10 },
  skipText: { color: COLORS.muted, fontSize: 15 },
  slide: { alignItems: 'center', gap: 24 },
  quote: { fontFamily: SERIF_ITALIC, fontSize: 28, lineHeight: 34, textAlign: 'center', color: COLORS.green, maxWidth: 320 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.sand },
  dotOn: { width: 22, backgroundColor: COLORS.green },
});
