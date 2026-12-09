"use client";

const SOUND_KEY = "nate-portfolio-sounds";

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function getSoundsEnabledSnapshot(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "1";
  } catch {
    return false;
  }
}

export function subscribeSoundsEnabled(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  return () => listeners.delete(onStoreChange);
}

export function setSoundsEnabledPersisted(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? "1" : "0");
  } catch {
    /* ignore */
  }
  emit();
}

export function getSoundsEnabledServerSnapshot(): boolean {
  return false;
}