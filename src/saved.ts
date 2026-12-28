import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DESIGNS } from './designs';

export type SavedDesign = { id: string; designId: string; name: string; choice: string; savedAt: number };

const KEY = 'neqshe.saved-designs';

/** The customer's saved designs, kept on their phone. */
export function useSavedDesigns() {
  const [items, setItems] = useState<SavedDesign[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => {
        const stored = text ? JSON.parse(text) : [];
        if (Array.isArray(stored)) setItems(stored);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    // Wait for the first load so an empty list never overwrites what is stored.
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items, ready]);

  const save = useCallback((design: Pick<SavedDesign, 'designId' | 'name' | 'choice'>) => {
    const now = Date.now();
    setItems((list) => [{ ...design, id: String(now), savedAt: now }, ...list]);
  }, []);
  const remove = useCallback((id: string) => setItems((list) => list.filter((i) => i.id !== id)), []);

  // Saves of designs no longer on sale are hidden, but stay stored on the phone.
  const shown = items.filter((i) => DESIGNS.some((d) => d.id === i.designId));

  return { items: shown, ready, save, remove };
}
