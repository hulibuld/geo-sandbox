// src/store/hooks.js —— 订阅状态树与悬浮窗状态的最小 Preact 钩子。
import { useEffect, useState } from 'preact/hooks';
import { getState, subscribe } from './sandboxStore.js';
import { getWindows, subscribeWindows, initWindows } from './windowStore.js';

export function useStore() {
  const [, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick((v) => (v + 1) % 100000)), []);
  return getState();
}

export function useWindows() {
  initWindows();
  const [, setTick] = useState(0);
  useEffect(() => subscribeWindows(() => setTick((v) => (v + 1) % 100000)), []);
  return getWindows();
}

export function useLocaleTick() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick((v) => (v + 1) % 100000);
    window.addEventListener('geo-locale', fn);
    return () => window.removeEventListener('geo-locale', fn);
  }, []);
}
