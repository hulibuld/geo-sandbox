// src/ui/controls.jsx —— 共享控件：带进度填充的刻度滑块与百分比换算。
export function pctOf(value, min, max) {
  const span = Number(max) - Number(min);
  if (!(span > 0)) return 0;
  return Math.max(0, Math.min(100, ((Number(value) - Number(min)) / span) * 100));
}

export default function Range({ value, min, max, step, onInput, disabled, label, cls = '' }) {
  const pct = pctOf(value, min, max);
  return (
    <input
      type="range"
      class={`range${cls ? ` ${cls}` : ''}`}
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      aria-label={label}
      style={{ '--pct': `${pct.toFixed(2)}%` }}
      onInput={onInput}
    />
  );
}
