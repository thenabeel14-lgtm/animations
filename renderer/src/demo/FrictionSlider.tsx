import { n } from "../engine/core";
import { LABEL_FONT, THEME } from "../engine/theme";

export const SLIDER = { x: 192, y: 130, width: 1000, height: 330 } as const;

/** Screen-space control. `value` is the real friction coefficient the world is using. */
export const FrictionSlider = ({ value, max = 1, hand }: { value: number; max?: number; hand: number }) => {
  const { x, width } = SLIDER;
  const y = SLIDER.y + 210;
  const knob = x + 40 + (width - 80) * (value / max);
  return (
    <g>
      <text x={x + 24} y={SLIDER.y + 96} fontFamily={LABEL_FONT} fontSize={104} fill={THEME.ink}>friction</text>
      <text x={x + width - 24} y={SLIDER.y + 96} textAnchor="end" fontSize={104} fill={THEME.accentA}>
        <tspan fontFamily="KaTeX_Math" fontStyle="italic">μ</tspan>
        <tspan fontFamily="KaTeX_Main" dx={24}>{value.toFixed(2)}</tspan>
      </text>
      <rect x={x + 20} y={y - 14} width={width - 40} height={28} rx={14} fill={THEME.greyLight} />
      <rect x={x + 20} y={y - 14} width={n(knob - x - 20)} height={28} rx={14} fill={THEME.accentA} />
      <circle cx={n(knob)} cy={y + 8} r={50} fill={THEME.ink} opacity={0.16} />
      <circle cx={n(knob)} cy={y} r={46} fill={THEME.rim} stroke={THEME.accentA} strokeWidth={14} />
      {/* Pointing hand, tip on the knob. */}
      <g transform={`translate(${n(knob - 6)} ${n(y + 14 + 240 * (1 - hand))})`} opacity={hand} stroke={THEME.ink} strokeWidth={10} strokeLinejoin="round" fill={THEME.rim}>
        <path d="M-18 6a18 18 0 0 1 36 0v74a17 17 0 0 1 34 2a17 17 0 0 1 32 6a16 16 0 0 1 30 8v44c0 44-28 76-74 76h-14c-30 0-48-14-62-38l-38-62c-12-20 14-38 30-22l26 26z" />
      </g>
    </g>
  );
};
