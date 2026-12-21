// src/ui/icons.jsx —— 统一内联 SVG 线性图标：24 网格、1.6 线宽、currentColor，替代常规字体下会缺字的字符图标。
const BASE = {
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 1.6,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
};
const DOT = { fill: 'currentColor', stroke: 'none' };
const SOLID = { fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 1.2, 'stroke-linejoin': 'round' };

const SHAPES = {
  mark: (
    <g stroke="none">
      <rect width="24" height="24" fill="#12303b" />
      <path d="M1.6 20.6C4.2 15.2 6.2 10.8 7.2 8.8 7.8 7.6 8.9 7.6 9.5 8.8 10.8 11.4 12.4 15.2 13.8 20.6Z" fill="#f4efe3" />
      <path d="M11.2 20.6C13.2 15.6 14.7 11.8 15.5 10.2 16.1 9.1 17.2 9.1 17.8 10.2 19.2 12.8 20.8 16.6 22.4 20.6Z" fill="#f4efe3" />
      <path d="M14.6 11.8C10.4 13 9 15 10.6 17 12 18.8 12.6 20.4 11 24L15 24C16.2 20.6 15.4 18.6 14.4 17 13.2 15.2 13.8 13.6 16.4 12.4Z" fill="#2fd3c3" />
    </g>
  ),
  layers: (
    <>
      <path d="M12 3.5 20.5 8 12 12.5 3.5 8Z" />
      <path d="M3.5 12.2 12 16.7 20.5 12.2" />
      <path d="M3.5 16.4 12 20.9 20.5 16.4" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h8M16 7h4M4 17h4M12 17h8" />
      <circle cx="14" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  mapprofile: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" />
      <path d="M3.5 15.5 8.5 10.5 12 13.5 16 8.5 20.5 13" />
    </>
  ),
  threshold: (
    <>
      <path d="M12 4.2 20.8 19.2H3.2Z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="17.2" r="0.7" {...DOT} />
    </>
  ),
  borehole: (
    <>
      <path d="M12 3.5v11" />
      <path d="M8.6 11.2 12 14.6l3.4-3.4" />
      <path d="M3.5 19.5h17" />
      <path d="M6.5 19.5v-2.5M17.5 19.5v-2.5" />
    </>
  ),
  measure: (
    <>
      <rect x="3.5" y="8" width="17" height="8" />
      <path d="M7.5 8v3M11.5 8v4.2M15.5 8v3M19.5 8v4.2" />
    </>
  ),
  compare: (<><path d="M4 9h13.5l-3.2-3.2" /><path d="M20 15H6.5l3.2 3.2" /></>),
  qa: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.7" />
      <circle cx="12" cy="16.6" r="0.7" {...DOT} />
    </>
  ),
  citations: (
    <>
      <path d="M12 6.6C10 5.2 7.2 4.7 4 5.2v12.9c3.2-.5 6 0 8 1.4 2-1.4 4.8-1.9 8-1.4V5.2c-3.2-.5-6 0-8 1.4Z" />
      <path d="M12 6.6v12.9" />
    </>
  ),
  lecture: (
    <>
      <path d="M3.8 4.6h16.4" />
      <path d="M5.4 4.6v9.8h13.2V4.6" />
      <path d="M12 14.4v5" />
      <path d="M8.4 19.6h7.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5 7.2 7.2M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
    </>
  ),
  moon: (<path d="M20 14.6A8.4 8.4 0 0 1 9.4 4 7 7 0 1 0 20 14.6Z" />),
  export: (
    <>
      <path d="M12 15V4.5" />
      <path d="M8.2 8 12 4.2 15.8 8" />
      <path d="M4.5 14.5v5h15v-5" />
    </>
  ),
  chevronDown: (<path d="M6.5 9.5 12 15l5.5-5.5" />),
  close: (<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />),
  mute: (
    <>
      <path d="M4 9.5v5h3.2L12 18.2V5.8L7.2 9.5Z" />
      <path d="M15.8 9.6l4.4 4.8M20.2 9.6l-4.4 4.8" />
    </>
  ),
  unmute: (
    <>
      <path d="M4 9.5v5h3.2L12 18.2V5.8L7.2 9.5Z" />
      <path d="M15.4 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4" />
    </>
  ),
  undo: (
    <>
      <path d="M9 7.2 4.6 11.6 9 16" />
      <path d="M4.6 11.6h9.6a4.8 4.8 0 0 1 0 9.6H10" />
    </>
  ),
  reset: (
    <>
      <path d="M19.6 12a7.6 7.6 0 1 1-2.5-5.6" />
      <path d="M19.8 4.4v4.8H15" />
    </>
  ),
  play: (<path d="M8.5 5.6v12.8L19 12Z" />),
  pause: (<path d="M9.2 5.6v12.8M14.8 5.6v12.8" />),
  forest: (
    <>
      <path d="M12 3.5 7.4 11h9.2Z" />
      <path d="M12 9.5 5.6 17.4h12.8Z" />
      <path d="M12 17.4v3.6" />
    </>
  ),
  ditch: (<path d="M3.5 8.5h4.6l2.2 8h3.4l2.2-8h4.6" />),
  wall: (
    <>
      <path d="M4.5 20V6.5h6.5V20" />
      <path d="M11 20h8.5" />
      <path d="M14.5 20v-4.2M17.8 20v-7.4" />
    </>
  ),
  evacuate: (
    <>
      <path d="M3.5 11.2 9 6l5.5 5.2" />
      <path d="M5.2 10.4V20h7.6v-9.6" />
      <path d="M15.5 15.2h5.3M18.4 12.8l2.4 2.4-2.4 2.4" />
    </>
  ),
  sculpt: (<><path d="M5 6.8c4.2-2.6 9.8-2.6 14 0" /><path d="M12 4.6V20" /></>),
  rain: (
    <>
      <path d="M7.2 14.6a3.9 3.9 0 0 1 .6-7.7 5.4 5.4 0 0 1 10.2 1.2 3.4 3.4 0 0 1-.6 6.5Z" />
      <path d="M8.6 17.6l-1 2.6M12.4 17.6l-1 2.6M16.2 17.6l-1 2.6" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="6.6" />
      <path d="M12 2.6v3.6M12 17.8v3.6M2.6 12h3.6M17.8 12h3.6" />
    </>
  ),
  check: (<path d="M5 12.6l4.6 4.6L19 7.6" />),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.4" />
      <circle cx="12" cy="7.9" r="0.7" {...DOT} />
    </>
  ),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.2V12l3.2 2" /></>),
  grid: (<path d="M3.6 9h16.8M3.6 15h16.8M9 3.6v16.8M15 3.6v16.8" />),
  cube: (
    <>
      <path d="M12 3.5 20 7.8v8.4L12 20.5 4 16.2V7.8Z" />
      <path d="M4 7.8 12 12l8-4.2M12 12v8.5" />
    </>
  ),
  topview: (<><rect x="4.5" y="4.5" width="15" height="15" /><circle cx="12" cy="12" r="2.4" /></>),
  lowview: (
    <>
      <path d="M3.5 18.5h17" />
      <path d="M5 18.5c1.5-5 4-8 7.5-8s5.5 3 6.5 8" />
      <circle cx="18.6" cy="7" r="1.6" />
    </>
  ),
  house: (
    <>
      <path d="M4 11.5 12 4.5l8 7" />
      <path d="M6 10v9.5h12V10" />
      <path d="M10 19.5v-5h4v5" />
    </>
  ),
  profileLine: (<><path d="M4 4v16h16" /><path d="M4 15 9 9.5l3.5 3.5L16 8l4 5" /></>),
  orbit: (<><ellipse cx="12" cy="12" rx="9" ry="4.2" /><circle cx="19" cy="10" r="1.6" {...DOT} /></>),
  railExpand: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" />
      <path d="M15.5 4.5v15" />
      <path d="M11.5 9.2 8 12l3.5 2.8" />
    </>
  ),
  railCollapse: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" />
      <path d="M15.5 4.5v15" />
      <path d="M8 9.2 11.5 12 8 14.8" />
    </>
  ),
  // 停靠栏竖条按钮上的三角：gripLeft 尖端指向左，gripRight 尖端指向右
  gripLeft: (<path d="M16.5 5.5 8 12l8.5 6.5Z" {...SOLID} />),
  gripRight: (<path d="M7.5 5.5 16 12l-8.5 6.5Z" {...SOLID} />),
  qualityNormal: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.6" {...DOT} /></>),
  qualityUltra: (
    <>
      <path d="M11 4 12.6 9.4 18 11 12.6 12.6 11 18 9.4 12.6 4 11 9.4 9.4Z" />
      <circle cx="18.6" cy="5.6" r="1.5" {...DOT} />
    </>
  ),
};

export const ICON_NAMES = Object.keys(SHAPES);

export default function Icon({ name, size = 16, cls = '' }) {
  const shape = SHAPES[name];
  if (!shape) return null;
  return (
    <svg
      class={`ico${cls ? ` ${cls}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      {...BASE}
    >
      {shape}
    </svg>
  );
}
