import { useSyncExternalStore } from 'react';
import { getFxMode, setFxMode, subscribeFxMode, type FxMode } from '@/lib/sakugaFx';

/** The interaction-effects level ("subtle" by default), shared across the app and persisted. */
export function useFxMode(): [FxMode, (mode: FxMode) => void] {
  const mode = useSyncExternalStore(subscribeFxMode, getFxMode, (): FxMode => 'subtle');
  return [mode, setFxMode];
}
