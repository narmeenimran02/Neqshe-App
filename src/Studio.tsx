import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated, Image, KeyboardAvoidingView, Share, PanResponder, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { useFonts } from 'expo-font';
import { Canvas, Picture, Skia, useFont, useImage } from '@shopify/react-native-skia';
import { DESIGNS, NAME_FONTS, FontKey } from './designs';
import { BOTTLE_HEIGHT, BOTTLE_WIDTH, RADIUS, drawBottle, makeLabel } from './drawBottle';
import { COLORS, SERIF } from './theme';
import { useSpin } from './useSpin';
import { Bouncy, success } from './motion';
import { SavedDesign } from './saved';
import { BuyButton } from './BuyButton';

// "Original" matches the lettering of each design; the others are the customer's choice.
const CHOICES = [
  'Original', 'Script', 'Modern', 'Classic', 'Handwritten',
  'Elegant', 'Dainty', 'Retro', 'Tall', 'Royal', 'Chunky',
] as const;
const angleFor = (x: number) => (x - 0.5) * 2 * Math.PI;

type Props = {
  active: boolean;
  onBack: () => void;
  /** A saved design to open; `at` changes each time one is picked. */
  load: { item: SavedDesign; at: number } | null;
  saved: SavedDesign[];
  canSave: boolean;
  onSave: (design: { designId: string; name: string; choice: string }) => void;
  onShowSaved: () => void;
};

export function Studio({ active, onBack, load, saved, canSave, onSave, onShowSaved }: Props) {
  const [design, setDesign] = useState(DESIGNS[0]);
  const [choice, setChoice] = useState<(typeof CHOICES)[number]>('Original');
  const [name, setName] = useState('');
  // Keeps turning; pauses while the customer drags or types.
  const { angle, setAngle, hold } = useSpin(active);

  // Fonts for the print (Skia) and for the buttons (React Native).
  const skiaFonts: Record<FontKey, ReturnType<typeof useFont>> = {
    Script: useFont(NAME_FONTS.Script, 100),
    Modern: useFont(NAME_FONTS.Modern, 100),
    Classic: useFont(NAME_FONTS.Classic, 100),
    Handwritten: useFont(NAME_FONTS.Handwritten, 100),
    Flowing: useFont(NAME_FONTS.Flowing, 100),
    Chunky: useFont(NAME_FONTS.Chunky, 100),
    Slab: useFont(NAME_FONTS.Slab, 100),
    Light: useFont(NAME_FONTS.Light, 100),
    Elegant: useFont(NAME_FONTS.Elegant, 100),
    Dainty: useFont(NAME_FONTS.Dainty, 100),
    Retro: useFont(NAME_FONTS.Retro, 100),
    Tall: useFont(NAME_FONTS.Tall, 100),
    Royal: useFont(NAME_FONTS.Royal, 100),
  };
  const [buttonFontsReady] = useFonts(NAME_FONTS);
  const slot = design.name;
  const font = skiaFonts[choice === 'Original' ? (slot?.font ?? 'Modern') : choice];
  const art = useImage(design.art);
  const photo = useImage(require('../assets/tumbler.png'));
  const printed = name.trim() || slot?.sample || '';

  // Open a saved design when one is picked from "My designs".
  useEffect(() => {
    if (!load) return;
    const d = DESIGNS.find((x) => x.id === load.item.designId) ?? DESIGNS[0];
    setDesign(d);
    setName(load.item.name);
    setChoice(CHOICES.find((c) => c === load.item.choice) ?? 'Original');
    setAngle(d.name ? angleFor(d.name.x) : 0);
    hold(2000);
  }, [load, setAngle, hold]);

  // The tumbler gives a small bounce when its design or lettering changes.
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    pop.setValue(0.93);
    Animated.spring(pop, { toValue: 1, speed: 14, bounciness: 12, useNativeDriver: true }).start();
  }, [design, choice, pop]);

  const savedName = slot ? name.trim() : '';
  const alreadySaved = saved.some((s) => s.designId === design.id && s.name === savedName && s.choice === choice);
  const needsName = !!slot && !savedName;
  const saveText = needsName
    ? 'Type a name to save'
    : alreadySaved
      ? '♥  Saved to My designs'
      : savedName ? `♡  Save ${savedName}’s tumbler` : '♡  Save this design';



  const { width, height } = useWindowDimensions();
  const scale = Math.min((width - 40) / BOTTLE_WIDTH, (height * 0.48) / BOTTLE_HEIGHT);

  const angleRef = useRef(angle);
  angleRef.current = angle;
  const startAngle = useRef(0);
  const scaleRef = useRef(scale);
  scaleRef.current = scale;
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
      onPanResponderMove: (_, g) => setAngle(startAngle.current - g.dx / (RADIUS * scaleRef.current)),
    }),
  ).current;

  const label = useMemo(
    () => (art && font ? makeLabel(Skia, art, slot, printed, font) : null),
    [art, slot, printed, font],
  );

  // Release each print once it has been replaced.
  useEffect(() => () => label?.dispose(), [label]);

  const picture = useMemo(() => {
    if (!label || !photo) return null;
    const recorder = Skia.PictureRecorder();
    const canvas = recorder.beginRecording(Skia.XYWHRect(0, 0, BOTTLE_WIDTH * scale, BOTTLE_HEIGHT * scale));
    canvas.scale(scale, scale);
    drawBottle(Skia, canvas, photo, label, angle);
    return recorder.finishRecordingAsPicture();
  }, [photo, label, angle, scale]);

  const missing = slot && font ? font.getGlyphIDs(slot.capitals ? printed.toUpperCase() : printed).includes(0) : false;

  return (
    <View style={styles.fill}>
    <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <Bouncy onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>← Products</Text>
        </Bouncy>
        <Bouncy onPress={onShowSaved} style={styles.back}>
          <Text style={styles.backText}>♥ My designs{saved.length ? ` (${saved.length})` : ''}</Text>
        </Bouncy>
      </View>
      <Text style={styles.title}>Make it yours</Text>

      <Animated.View
        {...drag.panHandlers}
        accessible
        accessibilityLabel={`Tumbler preview, ${design.title} design. Drag sideways to turn.`}
        style={{ width: BOTTLE_WIDTH * scale, height: BOTTLE_HEIGHT * scale, alignSelf: 'center', transform: [{ scale: pop }] }}
      >
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          {picture && <Picture picture={picture} />}
        </Canvas>
      </Animated.View>
      <Text style={styles.hint}>Drag to turn the tumbler</Text>

      <Text style={styles.heading}>Design · <Text style={styles.chosen}>{design.title}</Text></Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.designs}>
        {DESIGNS.map((d) => (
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

      {slot ? (
        <>
          <Text style={styles.heading}>Your name</Text>
          <TextInput
            value={name}
            placeholder={slot.sample}
            placeholderTextColor="#999"
            onChangeText={(t) => {
              setName(t);
              hold(1500);
              setAngle(angleFor(slot.x));
            }}
            returnKeyType="done"
            maxLength={16}
            autoCorrect={false}
            style={styles.input}
          />
          {missing && <Text style={styles.warning}>This font cannot print one of those characters.</Text>}

          <Text style={styles.heading}>Font</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fonts}>
            {CHOICES.map((f) => (
              <Bouncy
                key={f}
                onPress={() => {
                  setChoice(f);
                  hold(2000);
                  setAngle(angleFor(slot.x));
                }}
                accessibilityState={{ selected: f === choice }}
                style={[styles.chip, f === choice && styles.selected]}
              >
                <Text style={[styles.fontSample, buttonFontsReady && f !== 'Original' && { fontFamily: f }]}>{f}</Text>
              </Bouncy>
            ))}
          </ScrollView>
        </>
      ) : (
        <Text style={styles.hint}>This design has no editable name.</Text>
      )}
      <BuyButton
        order={{ designId: design.id, name: name.trim(), font: choice }}
        onNameConfirmed={setName}
      />
    </ScrollView>
    <View style={styles.bar}>

      <View style={styles.fill}>
      <Bouncy
        disabled={needsName || alreadySaved || !canSave}
        onPress={() => {
          onSave({ designId: design.id, name: savedName, choice });
          success();
        }}
        style={[styles.save, needsName && styles.saveOff]}
      >
        <Text numberOfLines={1} style={[styles.saveText, needsName && styles.saveTextOff]}>{saveText}</Text>
      </Bouncy>
      </View>
    </View>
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
