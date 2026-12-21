// src/ui/MapProfilePanel.jsx —— 制图 + 剖面双联侧栏：上半 2D 等高线、下半 A–B 剖面，中间可拖拽分隔条。
import { useEffect, useRef, useState } from 'preact/hooks';
import { setProfilePanelOpen } from '../store/viewActions.js';
import ContourMapWindow from './ContourMapWindow.jsx';
import ProfileWindow from './ProfileWindow.jsx';

const MIN_SPLIT = 30;
const MAX_SPLIT = 72;
const clampSplit = (v) => Math.max(MIN_SPLIT, Math.min(MAX_SPLIT, v));

export default function MapProfilePanel() {
  const [split, setSplit] = useState(56);
  const rootRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    setProfilePanelOpen(true);
    return () => setProfilePanelOpen(false);
  }, []);

  const onDown = (e) => {
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    dragRef.current = { top: box.top, height: box.height, clientY: e.clientY, raf: 0 };
    e.currentTarget.classList.add('is-drag');
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
  };
  const onMove = (e) => {
    const d = dragRef.current;
    if (!d || !d.height) return;
    d.clientY = e.clientY;
    if (d.raf) return;
    d.raf = requestAnimationFrame(() => {
      d.raf = 0;
      if (!dragRef.current) return;
      setSplit(clampSplit(((d.clientY - d.top) / d.height) * 100));
    });
  };
  const onUp = (e) => {
    dragRef.current = null;
    e.currentTarget.classList.remove('is-drag');
  };
  const onKey = (e) => {
    const step = e.key === 'ArrowUp' ? -2 : e.key === 'ArrowDown' ? 2 : 0;
    if (!step) return;
    e.preventDefault();
    setSplit((v) => clampSplit(v + step));
  };

  return (
    <div class="map-profile-panel" ref={rootRef} style={{ '--mp-split': `${split}%` }}>
      <section class="mp-top"><ContourMapWindow /></section>
      <div
        class="mp-splitter"
        role="separator"
        aria-orientation="horizontal"
        tabIndex={0}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      />
      <section class="mp-bottom"><ProfileWindow /></section>
    </div>
  );
}
