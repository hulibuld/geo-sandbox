import { useEffect, useRef } from 'preact/hooks';
import { cartoState } from '../scene/SceneManager.js';

const NICE = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];

function niceMeters(raw) {
  for (const v of NICE) if (v >= raw) return v;
  return NICE[NICE.length - 1];
}

export default function CartoOverlay() {
  const needleRef = useRef(null);
  const barRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const deg = (cartoState.azimuth * 180) / Math.PI;
      if (needleRef.current) {
        needleRef.current.setAttribute('transform', `rotate(${deg.toFixed(1)} 36 36)`);
      }
      if (barRef.current && labelRef.current) {
        const mpp = Math.max(1e-4, cartoState.metersPerPx || 1);
        const meters = niceMeters(mpp * 72);
        const px = Math.max(18, Math.min(140, meters / mpp));
        barRef.current.style.width = px.toFixed(1) + 'px';
        labelRef.current.textContent = meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div class="carto-overlay" aria-hidden="true">
      <svg class="compass" viewBox="0 0 72 72" width="58" height="58">
        <circle cx="36" cy="36" r="31" class="compass-dial" />
        <circle cx="36" cy="36" r="25" class="compass-ring" />
        <g ref={needleRef} class="compass-needle">
          <path d="M36 9 L41 36 L31 36 Z" class="compass-north" />
          <path d="M36 63 L41 36 L31 36 Z" class="compass-south" />
          <text x="36" y="18" text-anchor="middle" class="compass-label">N</text>
        </g>
        <circle cx="36" cy="36" r="2.2" class="compass-pin" />
      </svg>
      <div class="scale-box">
        <div ref={barRef} class="scale-bar" />
        <span ref={labelRef} class="scale-label">0 m</span>
      </div>
    </div>
  );
}
