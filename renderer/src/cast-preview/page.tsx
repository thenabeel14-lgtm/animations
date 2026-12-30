import { useState, type PointerEvent } from "react";
import { createRoot } from "react-dom/client";
import { Board } from "./Board";
import { CAST, CastDefs, CastRig, INFO, Silhouette, type CastName, type Character } from "../engine/cast";

const maxPoses = (CAST.max as Character).poses ?? {};
const NAMES = Object.keys(CAST) as CastName[];

const Inspector = () => {
  const [who, setWho] = useState<CastName>("max");
  const [expression, setExpression] = useState("Smug Genius");
  const [pose, setPose] = useState("standing");
  const [facing, setFacing] = useState(20);
  const [hat, setHat] = useState(0);
  const [squash, setSquash] = useState(1);
  const [black, setBlack] = useState(false);
  const c: Character = CAST[who];
  const p = who === "max" ? maxPoses[pose] : undefined;
  const pick = (name: CastName) => {
    setWho(name);
    setExpression(Object.keys(CAST[name].expressions)[0]);
    setPose("standing");
  };
  const drag = (e: PointerEvent) => {
    if (e.buttons) setFacing((f) => ((Math.round(f + e.movementX * 0.7) + 540) % 360) - 180);
  };
  return (
    <section className="inspect">
      <svg viewBox="-620 -1380 1240 1460" onPointerMove={drag} onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)} role="img" aria-label={`${INFO[who].name}, drag to turn`}>
        <CastDefs />
        <path d="M-560 0H560" stroke="#1A1D24" strokeWidth={4} opacity={0.35} />
        <Silhouette on={black}>
          <CastRig character={c} expression={expression} pose={p?.pose} facing={facing} squash={squash === 1 ? undefined : squash} hatOffset={{ y: -hat }} prop={!p} shadow={!black} />
        </Silhouette>
      </svg>
      <div className="panel">
        <h1>the cast</h1>
        <p>approved and locked. drag the character to turn them.</p>
        <div className="row">{NAMES.map((name) => <button key={name} aria-pressed={who === name} onClick={() => pick(name)}>{INFO[name].name}</button>)}</div>
        <h2>face</h2>
        <div className="row">{Object.keys(c.expressions).map((f) => <button key={f} aria-pressed={expression === f} onClick={() => setExpression(f)}>{f.toLowerCase()}</button>)}</div>
        {who === "max" ? (
          <>
            <h2>pose</h2>
            <div className="row">{["standing", ...Object.keys(maxPoses)].map((k) => (
              <button key={k} aria-pressed={pose === k} onClick={() => { setPose(k); if (maxPoses[k]) { setFacing(maxPoses[k].facing); setExpression(maxPoses[k].expression); } }}>{k.toLowerCase()}</button>
            ))}</div>
          </>
        ) : null}
        <label>turn <b>{facing}°</b><input type="range" min={-180} max={180} value={facing} onChange={(e) => setFacing(+e.target.value)} /></label>
        <label>squash <b>{squash.toFixed(2)}</b><input type="range" min={0.6} max={1.25} step={0.01} value={squash} onChange={(e) => setSquash(+e.target.value)} /></label>
        {c.head.hat ? <label>hat lift <b>{hat.toFixed(2)}</b><input type="range" min={0} max={1.2} step={0.01} value={hat} onChange={(e) => setHat(+e.target.value)} /></label> : null}
        <label className="check"><input type="checkbox" checked={black} onChange={(e) => setBlack(e.target.checked)} /> black shape test</label>
        <div className="chips">{INFO[who].colours.map((hex) => <span key={hex}><i style={{ background: hex }} />{hex}</span>)}</div>
      </div>
    </section>
  );
};

createRoot(document.getElementById("root")!).render(<><Inspector /><section className="board" tabIndex={0} aria-label="full cast board"><Board /></section></>);
