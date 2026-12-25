import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bouncy, Enter } from './motion';
import { COLORS, SERIF } from './theme';

const PRODUCTS = [
  { name: 'Tumbler', note: 'Make it yours', ready: true },
  { name: 'Mug', note: 'Coming soon', ready: false },
  { name: 'Bottle', note: 'Coming soon', ready: false },
];

type Props = { savedCount: number; onTumbler: () => void; onSaved: () => void; onReplay: () => void };

export function Menu({ savedCount, onTumbler, onSaved, onReplay }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityLabel="Menu"
        accessibilityState={{ expanded: open }}
        style={styles.burger}
      >
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.line} />
        ))}
      </Pressable>
      {open && (
        <View style={styles.links}>
          <Pressable onPress={onReplay} style={styles.link}>
            <Text style={styles.linkText}>Watch the introduction again</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL('https://www.neqshe.com')} style={styles.link}>
            <Text style={styles.linkText}>Visit neqshe.com</Text>
          </Pressable>
        </View>
      )}
      <Text style={styles.title}>What shall we make?</Text>
      {PRODUCTS.map((p, i) => (
        <Enter key={p.name} dy={28} delay={i * 90}>
        <Bouncy
          disabled={!p.ready}
          onPress={onTumbler}
          accessibilityState={{ disabled: !p.ready }}
          style={[styles.card, p.ready ? styles.cardReady : styles.cardSoon]}
        >
          <Text style={[styles.name, p.ready && styles.light]}>{p.name}</Text>
          <Text style={[styles.note, p.ready && styles.light]}>{p.ready ? `${p.note}  →` : p.note}</Text>
        </Bouncy>
        </Enter>
      ))}
      <Enter dy={28} delay={270}>
        <Bouncy onPress={onSaved} style={styles.saved}>
          <Text style={styles.savedText}>♥  My designs{savedCount ? ` (${savedCount})` : ''}</Text>
        </Bouncy>
      </Enter>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream, padding: 24, gap: 14 },
  burger: { width: 44, height: 44, justifyContent: 'center', gap: 6 },
  line: { width: 26, height: 2, borderRadius: 1, backgroundColor: COLORS.green },
  links: { backgroundColor: COLORS.sand, borderRadius: 14, paddingVertical: 4 },
  link: { padding: 14 },
  linkText: { color: COLORS.ink, fontSize: 15 },
  title: { fontFamily: SERIF, fontSize: 38, color: COLORS.ink, marginVertical: 14 },
  card: { borderRadius: 20, padding: 24, minHeight: 118, justifyContent: 'flex-end' },
  cardReady: { backgroundColor: COLORS.green },
  cardSoon: { backgroundColor: COLORS.sand },
  name: { fontFamily: SERIF, fontSize: 34, color: COLORS.muted },
  note: { fontSize: 14, color: COLORS.muted },
  light: { color: COLORS.cream },
  saved: { borderWidth: 1.5, borderColor: COLORS.green, borderRadius: 30, paddingVertical: 15, alignItems: 'center' },
  savedText: { color: COLORS.green, fontSize: 16, fontWeight: '600' },
});
