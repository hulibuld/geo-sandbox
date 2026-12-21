// src/ui/ViewRail.jsx —— 舞台左上角的机位预设竖条：图标 + 提示，视图控制贴着 3D 视口。
import { useStore, useLocaleTick } from '../store/hooks.js';
import { t } from '../i18n/index.js';
import * as act from '../store/geoActions.js';
import Icon from './icons.jsx';

const VIEWS = [
  ['persp', 'camera.persp', 'cube'],
  ['top', 'camera.top', 'topview'],
  ['low', 'camera.low', 'lowview'],
  ['village', 'camera.village', 'house'],
  ['profile', 'camera.profile', 'profileLine'],
  ['orbit', 'camera.orbit', 'orbit'],
];

export default function ViewRail() {
  const s = useStore();
  useLocaleTick();
  return (
    <div class="view-rail">
      {VIEWS.map(([id, key, icon]) => {
        const on = id === 'orbit' ? !!s.autoOrbit : s.camPreset === id;
        return (
          <button
            key={id}
            type="button"
            class={`view-btn${on ? ' is-on' : ''}`}
            data-tip={t(key)}
            aria-label={t(key)}
            aria-pressed={on}
            onClick={() => (id === 'orbit' ? act.toggleAutoOrbit() : act.setCamera(id))}
          >
            <Icon name={icon} size={16} />
          </button>
        );
      })}
    </div>
  );
}
