import "katex/dist/katex.min.css";
import katex from "katex";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
import { add, clamp, len, mul, n, rotate, settle, springIn, unit, vec, VIEW, type Rect, type Vec } from "./core";
import { LABEL_FONT, THEME } from "./theme";
import { useCameraTrack } from "./VirtualCamera2D";

const FONTS = [
  "72px KaTeX_Main", "bold 72px KaTeX_Main", "italic 72px KaTeX_Math", "72px KaTeX_SansSerif", "bold 72px KaTeX_SansSerif", "72px KaTeX_Size1",
  "72px KaTeX_Size2",
];

/** Holds the render until the maths fonts are really there. */
const useMathFonts = (): boolean => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("loading maths fonts"));
  useEffect(() => {
    Promise.all(FONTS.map((f) => document.fonts.load(f)))
      .then((found) => {
        if (found.some((faces) => faces.length === 0)) throw new Error("a katex font is missing");
        setReady(true);
        continueRender(handle);
      })
      .catch((error) => cancelRender(error));
  }, [handle]);
  return ready;
};

export interface Vector {
  id: string;
  /** Where it acts, world pixels. */
  from: Vec;
  /** Real value: newtons or m/s, y down. Take it from the world, never type it in. */
  value: Vec;
  kind: "force" | "velocity";
  /** Letter and small letter: ["F", "g"]. */
  symbol: readonly [string, string?];
  /** Screen pixels per newton or m/s. Use one number for the whole scene. */
  scale: number;
  since: number;
  until?: number;
  /** Only for danger. */
  danger?: boolean;
  /** Moves the arrow sideways so two on the same line don't cover each other, screen px. */
  shift?: Vec;
  /** Fixes the side the label sits on. */
  label?: "left" | "right" | "above" | "below";
}

const UNIT = { force: "N", velocity: "m/s" } as const;

export const formatValue = (value: number): string => {
  const shown = Math.abs(value) >= 100 ? Math.round(value).toString() : (Math.round(value * 10) / 10).toFixed(1);
  return shown === "-0.0" ? "0.0" : shown;
};

const VectorArrow = ({ vector }: { vector: Vector }) => {
  const frame = useCurrentFrame();
  const track = useCameraTrack();
  const age = frame - vector.since;
  if (age < 0 || (vector.until !== undefined && frame > vector.until + 8)) return null;
  const show = clamp((age + 1) / 6) * (vector.until === undefined ? 1 : clamp(1 - (frame - vector.until) / 8));
  const size = len(vector.value);
  const colour = vector.danger ? THEME.accentB : vector.kind === "force" ? THEME.accentA : THEME.ink;
  const start = add(track.toScreen(vector.from, frame), vector.shift ?? vec(0, 0));
  const dir = rotate(unit(vector.value), track.at(frame).tilt);
  const length = size * vector.scale * clamp((age + 1) / 6);
  const tip = add(start, mul(dir, length));
  const side = vec(-dir.y, dir.x);
  const dot = size * vector.scale < 60;
  const neck = add(start, mul(dir, length - 48));
  const at = (p: Vec, along: number, across: number) => {
    const q = add(p, add(mul(dir, along), mul(side, across)));
    return `${n(q.x)} ${n(q.y)}`;
  };

  const place = vector.label ?? (Math.abs(dir.x) > Math.abs(dir.y) ? "above" : "right");
  const text = {
    x: place === "left" ? tip.x - 44 : place === "right" ? tip.x + 44 : tip.x,
    y: place === "above" ? tip.y - 52 : place === "below" ? tip.y + 104 : tip.y + 26,
    anchor: place === "left" ? "end" : place === "right" ? "start" : "middle",
  } as const;
  const [letter, small] = vector.symbol;

  return (
    <g opacity={show}>
      <g filter="url(#hud-bloom)">
        {dot ? (
          <circle cx={n(start.x)} cy={n(start.y)} r={16} fill={colour} />
        ) : vector.kind === "force" ? (
          <path fill={colour} stroke={colour} strokeWidth={6} strokeLinejoin="round"
            d={`M${at(start, 0, -7)}L${at(neck, 6, -7)}L${at(neck, 0, -26)}L${at(tip, 0, 0)}L${at(neck, 0, 26)}L${at(neck, 6, 7)}L${at(start, 0, 7)}Z`} />
        ) : (
          <>
            <path d={`M${at(start, 0, 0)}L${at(neck, 0, 0)}`} stroke={colour} strokeWidth={14} strokeDasharray="34 24" strokeLinecap="round" />
            <path fill={colour} stroke={colour} strokeWidth={6} strokeLinejoin="round"
              d={`M${at(neck, 0, -26)}L${at(tip, 0, 0)}L${at(neck, 0, 26)}Z`} />
          </>
        )}
      </g>
      <text x={n(text.x)} y={n(text.y)} textAnchor={text.anchor} fill={colour} fontSize={76}
        stroke={THEME.paper} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">
        <tspan fontFamily="KaTeX_Math" fontStyle="italic">{letter}</tspan>
        {small ? <tspan fontFamily="KaTeX_Math" fontStyle="italic" fontSize={52} dy={16}>{small}</tspan> : null}
        <tspan fontFamily={LABEL_FONT} dy={small ? -16 : 0} dx={18}>{`${formatValue(size)} ${UNIT[vector.kind]}`}</tspan>
      </text>
    </g>
  );
};

/** Dotted path ahead of a thrown thing. Dots it has already passed disappear. */
export const TrajectoryPreview = ({ points, since, passedAt, muted }: {
  points: Vec[]; since: number;
  /** Frame the body starts along the path (one point per frame). */
  passedAt: number;
  /** Grey, for a path that only serves as a comparison. */
  muted?: boolean;
}) => {
  const frame = useCurrentFrame();
  const track = useCameraTrack();
  if (frame < since) return null;
  const drawn = settle(frame - since, 0.9) * points.length;
  const gap = 4;
  return (
    <g fill={muted ? THEME.grey : THEME.accentA}>
      {points.map((p, i) => {
        if (i % gap || i > drawn || i < frame - passedAt) return null;
        const s = track.toScreen(p, frame);
        return <circle key={i} cx={n(s.x)} cy={n(s.y)} r={n(13 - 5 * (i / points.length))} opacity={0.85} />;
      })}
    </g>
  );
};

export interface EquationSymbol {
  /** Matches \htmlClass{sym-NAME}{...} in the tex. */
  name: string;
  /** World spot it flies out of: the prop it stands for. */
  from: (frame: number) => Vec;
  /** Keep a thin line to that prop until this frame. */
  linkUntil?: number;
}

export interface EquationProps {
  id: string;
  /** Wrap letters as \htmlClass{sym-NAME}{..} and operators as \htmlClass{op}{..}. */
  tex: string;
  symbols: EquationSymbol[];
  slot: Rect;
  since: number;
  until?: number;
  /** Second row with live numbers, updated from the world every frame. */
  live?: (frame: number) => string;
  /** Name of the symbol in focus. The rest drop to 40%. */
  focus?: (frame: number) => string | null;
  fontSize?: number;
}

const toHtml = (tex: string) =>
  katex.renderToString(tex, { displayMode: false, throwOnError: true, trust: true, strict: false });

export const Equation = ({ id, tex, symbols, slot, since, until, live, focus, fontSize = 150 }: EquationProps) => {
  const frame = useCurrentFrame();
  const track = useCameraTrack();
  const row = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<Record<string, Vec> | null>(null);
  const [handle] = useState(() => delayRender(`measuring equation ${id}`));
  const html = useMemo(() => toHtml(tex), [tex]);

  // Where each symbol sits when the equation is at rest. Read once, before anything moves.
  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const scale = box.width / element.offsetWidth;
    const found: Record<string, Vec> = {};
    for (const s of symbols) {
      const node = element.querySelector(`.sym-${s.name}`);
      if (!node) {
        cancelRender(new Error(`equation ${id} has no \\htmlClass{sym-${s.name}}`));
        return;
      }
      const r = node.getBoundingClientRect();
      found[s.name] = vec((r.x + r.width / 2 - box.x) / scale, (r.y + r.height / 2 - box.y) / scale);
    }
    // Both rows have to fit, or text ends up on the character or off the screen.
    const block = element.parentElement!;
    const width = Math.max(...Array.from(block.querySelectorAll(".katex")).map((k) => k.getBoundingClientRect().width / scale));
    const height = block.getBoundingClientRect().height / scale;
    if (width > slot.width || height > slot.height) {
      cancelRender(new Error(
        `equation ${id} is ${Math.round(width)}x${Math.round(height)} px, its slot is ${slot.width}x${slot.height}`,
      ));
      return;
    }
    setSlots(found);
    continueRender(handle);
    // Only the text and font size change the layout.
  }, [html, fontSize]); // eslint-disable-line react-hooks/exhaustive-deps

  const age = frame - since;
  const visible = age >= 0 && (until === undefined || frame < until + 14);
  const out = until === undefined ? 1 : clamp(1 - (frame - until) / 14);
  const active = focus?.(frame) ?? null;
  const symbolAge = (i: number) => age - i * 8;
  const rules = symbols.map((s, i) => {
    const land = springIn(symbolAge(i), 12);
    const home = slots?.[s.name] ?? vec(0, 0);
    const prop = track.toScreen(s.from(frame), frame, false);
    const away = mul(vec(prop.x - slot.x - home.x, prop.y - slot.y - home.y), 1 - land);
    const colour = active === s.name ? THEME.accentA : THEME.ink;
    const opacity = slots ? clamp(symbolAge(i) / 6) * (active && active !== s.name ? 0.4 : 1) : 0;
    return `#${id} .sym-${s.name}{position:relative;left:${n(away.x)}px;top:${n(away.y)}px;color:${colour};opacity:${n(opacity)}}`;
  });
  const landed = symbols.length * 8 + 22;
  rules.push(`#${id} .op{opacity:${n(springIn(age - landed, 16) * (active ? 0.4 : 1))}}`);

  return (
    <AbsoluteFill style={{ opacity: visible ? out : 0 }}>
      <svg width={VIEW.width} height={VIEW.height} style={{ position: "absolute" }}>
        {slots
          ? symbols.map((s, i) => {
              if (s.linkUntil === undefined || symbolAge(i) < 30) return null;
              const a = add(vec(slot.x, slot.y), add(slots[s.name], vec(0, fontSize * 0.55)));
              const b = track.toScreen(s.from(frame), frame, false);
              const shown = springIn(symbolAge(i) - 30, 12) * clamp((s.linkUntil - frame) / 10);
              if (shown <= 0) return null;
              return (
                <path key={s.name} fill="none" stroke={THEME.accentA} strokeWidth={6} strokeLinecap="round"
                  strokeDasharray="2 20" opacity={n(shown * 0.8)}
                  d={`M${n(a.x)} ${n(a.y)}C${n(a.x)} ${n((a.y + b.y) / 2)} ${n(b.x)} ${n((a.y + b.y) / 2)} ${n(b.x)} ${n(b.y)}`} />
              );
            })
          : null}
      </svg>
      <style>{rules.join("")}</style>
      <div id={id} style={{ position: "absolute", left: slot.x, top: slot.y, width: slot.width, color: THEME.ink, fontSize, lineHeight: 1.2, whiteSpace: "nowrap" }}>
        <div ref={row} dangerouslySetInnerHTML={{ __html: html }} />
        {live ? (
          <div
            style={{ fontSize: fontSize * 0.68, marginTop: fontSize * 0.2, opacity: springIn(age - landed - 16, 12) }}
            dangerouslySetInnerHTML={{ __html: toHtml(live(Math.max(frame, since))) }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export interface VectorAndFormulaHUDProps {
  /** At most 3 at once (rule 05). */
  vectors?: Vector[];
  equation?: EquationProps;
  children?: ReactNode;
}

/** Top layer. Arrows follow the action, text never shakes or tilts. */
export const VectorAndFormulaHUD = ({ vectors = [], equation, children }: VectorAndFormulaHUDProps) => {
  const frame = useCurrentFrame();
  const ready = useMathFonts();
  const live = vectors.filter((v) => frame >= v.since && (v.until === undefined || frame <= v.until));
  if (live.length > 3) throw new Error(`${live.length} arrows on frame ${frame}, the limit is 3`);
  return (
    <AbsoluteFill>
      <svg width={VIEW.width} height={VIEW.height} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}>
        <defs>
          <filter id="hud-bloom" filterUnits="userSpaceOnUse" x={0} y={0} width={VIEW.width} height={VIEW.height} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="26" result="wide" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="tight" />
            <feComponentTransfer in="wide" result="halo"><feFuncA type="linear" slope="0.6" /></feComponentTransfer>
            <feComponentTransfer in="tight" result="core"><feFuncA type="linear" slope="0.7" /></feComponentTransfer>
            <feMerge>
              <feMergeNode in="halo" /><feMergeNode in="core" /><feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {children}
        {vectors.map((v) => <VectorArrow key={v.id} vector={v} />)}
      </svg>
      {ready && equation ? <Equation {...equation} /> : null}
    </AbsoluteFill>
  );
};
