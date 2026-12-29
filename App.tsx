import { useCallback, useEffect, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Menu } from './src/Menu';
import { Enter } from './src/motion';
import { MyDesigns } from './src/MyDesigns';
import { Splash } from './src/Onboarding';
import { SavedDesign, useSavedDesigns } from './src/saved';
import { Studio } from './src/Studio';
import { COLORS, THEME_FONTS } from './src/theme';
import { BottleCatalog, BottleStudio } from './src/SteelBottle';
import type { BottleProduct } from './src/products';

// The number is how deep the screen is, which decides the direction it slides in from.
const DEPTH = { splash: 0, menu: 1, bottleCatalog: 2, studio: 2, bottleStudio: 3, saved: 4 };
type Screen = keyof typeof DEPTH;
const SEEN_INTRO = 'neqshe.seen-intro';

export default function App() {
  const [{ screen, dx }, setNav] = useState<{ screen: Screen; dx: number }>({ screen: 'splash', dx: 0 });
  // Once opened, the studio stays loaded so the customer's choices are not lost.
  const [studioOpened, setStudioOpened] = useState(false);
  const [bottleStudioOpened, setBottleStudioOpened] = useState(false);
  const [bottle, setBottle] = useState<BottleProduct>('steel-bottle');
  const [savedFrom, setSavedFrom] = useState<'menu' | 'studio'>('menu');
  const [load, setLoad] = useState<{ item: SavedDesign; at: number } | null>(null);
  const saved = useSavedDesigns();
  const [fontsReady] = useFonts(THEME_FONTS);

  // Returning customers go straight to the products. The menu can replay the introduction.
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(SEEN_INTRO)
      .then((seen) => seen && setNav({ screen: 'menu', dx: 0 }))
      .catch(() => {})
      .finally(() => setChecked(true));
  }, []);

  const go = useCallback((next: Screen) => {
    if (next === 'menu') AsyncStorage.setItem(SEEN_INTRO, 'yes').catch(() => {});
    if (next === 'studio') setStudioOpened(true);
    if (next === 'bottleStudio') setBottleStudioOpened(true);
    setNav((now) => ({ screen: next, dx: DEPTH[next] >= DEPTH[now.screen] ? 48 : -48 }));
  }, []);
  const showSaved = (from: 'menu' | 'studio') => {
    setSavedFrom(from);
    go('saved');
  };

  // Android's back button goes back one screen.
  useEffect(() => {
    if (screen !== 'studio' && screen !== 'bottleStudio' && screen !== 'bottleCatalog' && screen !== 'saved') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      go(
        screen === 'saved'
          ? savedFrom
          : screen === 'bottleStudio'
            ? 'bottleCatalog'
            : 'menu',
      );
      return true;
    });
    return () => back.remove();
  }, [screen, savedFrom, go]);

  if (!fontsReady || !checked) return <View style={{ flex: 1, backgroundColor: COLORS.green }} />;

  return (
    <SafeAreaProvider style={styles.safe}>
      {screen !== 'studio' && screen !== 'bottleStudio' && (
        <Enter key={screen} dx={dx} style={styles.safe}>
          {screen === 'splash' && <Splash onStart={() => go('menu')} />}
          {screen === 'menu' && (
            <Menu
              onTumbler={() => go('studio')}
              onBottles={() => go('bottleCatalog')}
              onReplay={() => go('splash')}
            />
          )}
          {screen === 'bottleCatalog' && (
            <BottleCatalog
              onBack={() => go('menu')}
              onSelect={(product) => {
                setBottle(product);
                go('bottleStudio');
              }}
            />
          )}
          {screen === 'saved' && (
            <MyDesigns
              items={saved.items}
              onBack={() => go(savedFrom)}
              onOpen={(item) => {
                setLoad({ item, at: Date.now() });
                go('studio');
              }}
              onRemove={saved.remove}
              onCreate={() => go('studio')}
            />
          )}
        </Enter>
      )}
      {studioOpened && (
        <Enter show={screen === 'studio'} dx={dx} style={styles.safe}>
          <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <Studio
                active={screen === 'studio'}
                onBack={() => go('menu')}
              />
            </KeyboardAvoidingView>
            {screen === 'studio' && <StatusBar style="dark" />}
          </SafeAreaView>
        </Enter>
      )}
      {bottleStudioOpened && (
        <Enter show={screen === 'bottleStudio'} dx={dx} style={styles.safe}>
          <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <BottleStudio
                key={bottle}
                active={screen === 'bottleStudio'}
                bottle={bottle}
                onBack={() => go('bottleCatalog')}
              />
            </KeyboardAvoidingView>
            {screen === 'bottleStudio' && <StatusBar style="dark" />}
          </SafeAreaView>
        </Enter>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
});
