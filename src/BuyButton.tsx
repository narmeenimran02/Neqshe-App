import { useState } from 'react';
import {
  Alert, Animated, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Bouncy, success } from './motion';
import { COLORS, SERIF } from './theme';
import { PRODUCT_CONFIG, type ProductType } from './products';

const API = process.env.EXPO_PUBLIC_CHECKOUT_API_URL;

type Order = { designId: string; name: string; font: string; product: ProductType };

function isCheckoutSession(value: unknown): value is { id: string; url: string } {
  return (
    !!value &&
    typeof value === 'object' &&
    'id' in value &&
    typeof value.id === 'string' &&
    'url' in value &&
    typeof value.url === 'string'
  );
}

function isPaymentStatus(value: unknown): value is { paid: boolean } {
  return !!value && typeof value === 'object' && 'paid' in value && typeof value.paid === 'boolean';
}

export function BuyButton({
  order,
  onNameConfirmed,
}: {
  order: Order;
  onNameConfirmed: (name: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [successVisible, setSuccessVisible] = useState(false);
  const [successName, setSuccessName] = useState('');
  const [successScale] = useState(() => new Animated.Value(0.72));
  const [successOpacity] = useState(() => new Animated.Value(0));

  const buy = async (confirmedName: string) => {
    if (!API) {
      setConfirmVisible(false);
      Alert.alert('Checkout unavailable', 'Set EXPO_PUBLIC_CHECKOUT_API_URL and restart the app.');
      return;
    }

    const name = confirmedName.trim();
    onNameConfirmed(name);
    setConfirmVisible(false);
    setBusy(true);
    try {
      const returnTo = Linking.createURL('paid');
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...order, name, returnTo }),
      });
      if (!response.ok) throw new Error('Could not start checkout.');

      const session: unknown = await response.json();
      if (!isCheckoutSession(session)) throw new Error('The checkout server returned an invalid session.');

      await WebBrowser.openAuthSessionAsync(session.url, returnTo);

      const verification = await fetch(`${API}?id=${encodeURIComponent(session.id)}`);
      if (!verification.ok) throw new Error('Could not verify the payment.');
      const payment: unknown = await verification.json();
      if (!isPaymentStatus(payment)) throw new Error('The checkout server returned an invalid payment status.');

      if (payment.paid) {
        setSuccessName(name);
        setSuccessVisible(true);
        success();
      } else {
        Alert.alert('Payment not completed', 'Your order has not been charged. You can try again when ready.');
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      Alert.alert('Something went wrong', 'Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Bouncy
        disabled={busy}
        onPress={() => {
          setNameDraft('');
          setConfirmVisible(true);
        }}
        style={[styles.buy, busy && styles.disabled]}
      >
        <Text style={styles.buyText}>{busy ? 'Please wait…' : `Buy now · ${PRODUCT_CONFIG[order.product].priceLabel}`}</Text>
      </Bouncy>

      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.backdrop}
        >
          <View style={styles.dialog} accessibilityViewIsModal>
            <Text style={styles.title}>
              Enter the name you&apos;d like on the {PRODUCT_CONFIG[order.product].label.toLowerCase()}
            </Text>
            <Text style={styles.message}>Add the name for your order and continue to checkout.</Text>
            <TextInput
              accessibilityLabel="Name for your order"
              autoCapitalize="words"
              autoCorrect={false}
              autoFocus
              maxLength={16}
              onChangeText={setNameDraft}
              placeholder="Enter a name"
              placeholderTextColor={COLORS.muted}
              returnKeyType="done"
              style={styles.input}
              value={nameDraft}
            />
            <View style={styles.actions}>
              <Bouncy onPress={() => setConfirmVisible(false)} style={styles.cancel}>
                <Text style={styles.cancelText}>Not now</Text>
              </Bouncy>
              <Bouncy
                disabled={!nameDraft.trim()}
                onPress={() => buy(nameDraft)}
                style={[styles.continue, !nameDraft.trim() && styles.disabled]}
              >
                <Text style={styles.continueText}>Continue to checkout</Text>
              </Bouncy>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={successVisible}
        transparent
        animationType="fade"
        onShow={() => {
          successScale.setValue(0.72);
          successOpacity.setValue(0);
          Animated.parallel([
            Animated.spring(successScale, {
              toValue: 1,
              speed: 16,
              bounciness: 12,
              useNativeDriver: true,
            }),
            Animated.timing(successOpacity, {
              toValue: 1,
              duration: 180,
              useNativeDriver: true,
            }),
          ]).start();
        }}
        onRequestClose={() => setSuccessVisible(false)}
      >
        <View style={styles.backdrop}>
          <Animated.View
            accessibilityViewIsModal
            style={[
              styles.successDialog,
              {
                opacity: successOpacity,
                transform: [{ scale: successScale }],
              },
            ]}
          >
            <View style={styles.successBadge}>
              <Text style={styles.successIcon}>✓</Text>
            </View>
            <Text accessibilityRole="header" style={styles.successTitle}>Congratulations!</Text>
            <Text style={styles.successMessage}>
              Your {PRODUCT_CONFIG[order.product].label} order for {successName} is confirmed. Thanks for your order!
            </Text>
            <Bouncy onPress={() => setSuccessVisible(false)} style={styles.successAction}>
              <Text style={styles.successActionText}>Back to my design</Text>
            </Bouncy>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  buy: {
    backgroundColor: COLORS.green,
    borderRadius: 30,
    padding: 15,
    alignItems: 'center',
  },
  buyText: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.5 },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  dialog: {
    padding: 22,
    borderRadius: 20,
    backgroundColor: COLORS.cream,
    gap: 12,
  },
  title: { color: COLORS.ink, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  message: { color: COLORS.muted, fontSize: 15, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: COLORS.sand,
    borderRadius: 10,
    padding: 12,
    fontSize: 18,
    color: COLORS.ink,
    backgroundColor: '#FFF',
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancel: { paddingVertical: 12, paddingHorizontal: 14, justifyContent: 'center' },
  cancelText: { color: COLORS.green, fontWeight: '600' },
  continue: {
    flex: 1,
    backgroundColor: COLORS.green,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueText: { color: COLORS.cream, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  successDialog: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 22,
    backgroundColor: COLORS.cream,
    gap: 14,
  },
  successBadge: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: COLORS.green,
  },
  successIcon: { color: COLORS.cream, fontSize: 36, fontWeight: '700' },
  successTitle: { color: COLORS.ink, fontFamily: SERIF, fontSize: 32, textAlign: 'center' },
  successMessage: { color: COLORS.muted, fontSize: 16, lineHeight: 23, textAlign: 'center' },
  successAction: {
    marginTop: 4,
    borderRadius: 24,
    paddingVertical: 13,
    paddingHorizontal: 20,
    backgroundColor: COLORS.green,
    alignItems: 'center',
  },
  successActionText: { color: COLORS.cream, fontSize: 15, fontWeight: '600' },
});
