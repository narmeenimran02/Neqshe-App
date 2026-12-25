import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';

// A little buzz under the finger. Ignored on devices that cannot do it.
export const tap = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };
export const success = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };

/** Fades and slides its contents in each time `show` becomes true. */
export function Enter({ show = true, dx = 0, dy = 0, delay = 0, style, children }: {
  show?: boolean; dx?: number; dy?: number; delay?: number; style?: StyleProp<ViewStyle>; children: ReactNode;
}) {
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!show) return v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 340, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [show, delay, v]);

  const move = {
    opacity: v,
    transform: [
      { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [dx, 0] }) },
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) },
    ],
  };
  return <Animated.View style={[style, move, !show && { display: 'none' }]}>{children}</Animated.View>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A button that squishes slightly when pressed. */
export function Bouncy({ style, onPress, children, ...rest }: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>; children: ReactNode;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const spring = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 8, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      onPressIn={() => spring(0.94)}
      onPressOut={() => spring(1)}
      onPress={(e) => {
        tap();
        onPress?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}
