import { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bouncy } from './motion';
import { COLORS } from './theme';

const SPLASH_MS = 3000;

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
    <SafeAreaView style={[styles.screen, { backgroundColor: COLORS.cream }]}>
      <StatusBar style="dark" />
      <Animated.View style={[styles.middle, { opacity: intro }]}>
        <Image
          source={require('../assets/app-logo.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="NeqShe"
        />
      </Animated.View>
      <Animated.View style={{ opacity: button }}>
        <Bouncy disabled={!ready} onPress={onStart} style={[styles.button, { backgroundColor: COLORS.green }]}>
          <Text style={[styles.buttonText, { color: COLORS.cream }]}>Get started</Text>
        </Bouncy>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.cream, padding: 24 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: '80%', height: 120 },
  button: { backgroundColor: COLORS.green, borderRadius: 30, paddingVertical: 17, alignItems: 'center' },
  buttonText: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
});
