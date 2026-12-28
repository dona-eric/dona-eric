"use client";

import { useSyncExternalStore } from "react";

// One shared 1-second clock. Server render and hydration see `null`, then the live time.
let now = null;
let timer = null;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export const useNow = () => useSyncExternalStore(subscribe, () => now, () => null);
