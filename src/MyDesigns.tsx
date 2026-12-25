import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skia, useFont, useImage } from '@shopify/react-native-skia';
import { DESIGNS, FontKey, NAME_FONTS } from './designs';
import { makeLabel } from './drawBottle';
import { Bouncy, Enter } from './motion';
import { SavedDesign } from './saved';
import { COLORS, SERIF } from './theme';
import { Tumbler } from './Tumbler';

function Card({ item, onOpen, onRemove }: { item: SavedDesign; onOpen: () => void; onRemove: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const design = DESIGNS.find((d) => d.id === item.designId) ?? DESIGNS[0];
  const slot = design.name;
  const fontKey = (item.choice === 'Original' ? (slot?.font ?? 'Modern') : item.choice) as FontKey;
  const art = useImage(design.art);
  const font = useFont(NAME_FONTS[fontKey], 100);
  const label = useMemo(
    () => (art && font ? makeLabel(Skia, art, slot, item.name, font) : null),
    [art, font, slot, item.name],
  );

  return (
    <View style={styles.card}>
      <Bouncy onPress={onOpen} accessibilityLabel={`Open ${item.name || design.title}`} style={styles.open}>
        <Tumbler label={label} angle={slot ? (slot.x - 0.5) * 2 * Math.PI : 0} height={170} />
        <Text style={styles.name} numberOfLines={1}>{item.name || design.title}</Text>
        <Text style={styles.detail} numberOfLines={1}>{design.title}</Text>
      </Bouncy>
      <Bouncy onPress={confirming ? onRemove : () => setConfirming(true)} style={styles.remove}>
        <Text style={[styles.removeText, confirming && styles.sure]}>{confirming ? 'Tap again to remove' : 'Remove'}</Text>
      </Bouncy>
    </View>
  );
}

export function MyDesigns({ items, onBack, onOpen, onRemove, onCreate }: {
  items: SavedDesign[];
  onBack: () => void;
  onOpen: (item: SavedDesign) => void;
  onRemove: (id: string) => void;
  onCreate: () => void;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Bouncy onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </Bouncy>
      <Text style={styles.title}>My designs</Text>
      <FlatList
        data={items}
        numColumns={2}
        keyExtractor={(i) => i.id}
        columnWrapperStyle={styles.columns}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <Enter dy={24} delay={Math.min(index, 5) * 70} style={styles.cell}>
            <Card item={item} onOpen={() => onOpen(item)} onRemove={() => onRemove(item.id)} />
          </Enter>
        )}
        ListEmptyComponent={
          <Enter dy={16} style={styles.empty}>
            <Text style={styles.emptyText}>Nothing saved yet. Make one you love and it will wait for you here.</Text>
            <Bouncy onPress={onCreate} style={styles.create}>
              <Text style={styles.createText}>Make a tumbler</Text>
            </Bouncy>
          </Enter>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream, paddingHorizontal: 20 },
  back: { alignSelf: 'flex-start', paddingVertical: 12 },
  backText: { color: COLORS.green, fontSize: 15, fontWeight: '600' },
  title: { fontFamily: SERIF, fontSize: 36, color: COLORS.ink, marginBottom: 12 },
  list: { gap: 12, paddingBottom: 24 },
  columns: { gap: 12 },
  cell: { width: '48%' },
  card: { backgroundColor: '#FFFDF8', borderRadius: 18, paddingVertical: 12, alignItems: 'center' },
  open: { alignItems: 'center', alignSelf: 'stretch', paddingHorizontal: 10 },
  name: { fontFamily: SERIF, fontSize: 22, color: COLORS.ink, marginTop: 6 },
  detail: { fontSize: 12, color: COLORS.muted },
  remove: { paddingVertical: 10, paddingHorizontal: 12 },
  removeText: { fontSize: 13, color: COLORS.muted },
  sure: { color: '#A33', fontWeight: '600' },
  empty: { alignItems: 'center', gap: 20, paddingTop: 60 },
  emptyText: { textAlign: 'center', color: COLORS.muted, fontSize: 16, lineHeight: 24, maxWidth: 260 },
  create: { backgroundColor: COLORS.green, borderRadius: 30, paddingVertical: 14, paddingHorizontal: 28 },
  createText: { color: COLORS.cream, fontWeight: '600', fontSize: 16 },
});
