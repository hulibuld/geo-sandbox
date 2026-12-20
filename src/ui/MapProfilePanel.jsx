// src/ui/MapProfilePanel.jsx —— 制图 + 剖面双联侧栏：上半 2D 等高线，下半 A–B 剖面。
import { useEffect } from 'preact/hooks';
import { setProfilePanelOpen } from '../store/viewActions.js';
import ContourMapWindow from './ContourMapWindow.jsx';
import ProfileWindow from './ProfileWindow.jsx';

export default function MapProfilePanel() {
  useEffect(() => {
    setProfilePanelOpen(true);
    return () => setProfilePanelOpen(false);
  }, []);
  return (
    <div class="map-profile-panel">
      <section class="mp-top"><ContourMapWindow /></section>
      <section class="mp-bottom"><ProfileWindow /></section>
    </div>
  );
}
