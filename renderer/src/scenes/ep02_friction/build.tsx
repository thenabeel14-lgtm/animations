/**
 * npm run storyboard:ep02
 * beats.tsx in, three things out: projects/ep02/plan.md (the beat sheet plan_to_cues.py reads),
 * projects/ep02/storyboard/panels/*.webp, and projects/ep02/storyboard/index.html.
 * Stops if a line doesn't fit its beat, a beat is over 8s, or max is missing too long.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { renderToStaticMarkup } from "react-dom/server";
import { CastDefs } from "../../engine/cast";
import { ACTS, BEATS, END, type Beat } from "./beats";
import { Clock, H, Hud, SETS, W } from "./draw";
import { BACK_AT, HICCUP_1, HICCUP_2, OFF_AT } from "./physics";

export const secs = (t: string) => { const [m, s] = t.split(":").map(Number); return m * 60 + s; };
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const GAP: Record<string, number> = { "": 0.15, "/t": 0.05, "/.8": 0.8 };
const lineOf = (l: string) => { const m = /^(\w+)(\/t|\/\.8)?: (.+)$/.exec(l); if (!m) throw new Error(`bad line: ${l}`); return { who: m[1], gap: m[2] ?? "", words: m[3] }; };
export const beats = BEATS.map((b, i) => {
  const start = secs(b.at);
  const end = secs(BEATS[i + 1]?.at ?? END);
  const lines = b.say.map(lineOf);
  const speech = lines.reduce((t, l, j) => t + (j || l.gap ? GAP[l.gap] : 0) + (l.words.split(/\s+/).length / 190) * 60, 0);
  return { ...b, n: i + 1, start, end, lines, speech, act: b.act, maxIn: renderToStaticMarkup(<>{b.draw}</>).includes("#3E2723") };
});
export const clockAt = (t: number) => (t < OFF_AT ? null : { left: mmss(Math.max(0, BACK_AT - t)), on: t >= BACK_AT || t === HICCUP_1 || t === HICCUP_2, warn: BACK_AT - t <= 60 });

export const problems = () => {
  const out: string[] = [];
  let gone = 0;
  let last = "";
  for (const b of beats) {
    const len = b.end - b.start;
    if (len < 3 || len > 8) out.push(`${b.at} is ${len}s long`);
    if (b.speech > len) out.push(`${b.at} needs ${b.speech.toFixed(1)}s of talking in ${len}s`);
    for (const l of b.lines) { if (/\d/.test(l.words)) out.push(`${b.at} has a digit in a spoken line`); if (l.words.split(/[.!?]/).some((s) => s.trim().split(/\s+/).length > 16)) out.push(`${b.at} has a sentence over 16 words`); }
    gone = b.maxIn ? 0 : gone + len;
    if (gone > 14) out.push(`${b.at} max has been off screen for ${gone}s`);
    const kind = /\[(\w)\]/.exec(b.mech)?.[1] ?? "?";
    if (last.endsWith(kind + kind)) out.push(`${b.at} is the third ${kind} in a row`);
    last += kind;
  }
  return out;
};

export const Panel = ({ b }: { b: Beat & { start: number } }) => {
  const c = clockAt(b.start);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
      <CastDefs />{SETS[b.set]()}{b.draw}
      {b.hud ? <Hud lines={b.hud.filter((h) => h !== "HUD goes dark")} /> : null}{c ? <Clock {...c} /> : null}
    </svg>
  );
};

const PROJECT = new URL("../../../../projects/ep02/", import.meta.url).pathname;
const HERE = new URL(".", import.meta.url).pathname;
const FULL: Record<string, string> = { "/t": "`[TIGHT CUT: 0.05s]` ", "/.8": "`[PAUSE: 0.8s]` ", "": "" };

const plan = () => {
  const head = ACTS.map((x, i) => {
    const [from, to] = [secs(x.at), secs(ACTS[i + 1]?.at ?? END)];
    const rows = beats.filter((b) => b.start >= from && b.start < to).map((b) => {
      const say = b.lines.length ? b.lines.map((l) => `${FULL[l.gap]}**${l.who}:** ${l.words}`).join("<br>") : "*(no words)*";
      const hud = (b.hud ?? []).map((h) => `\`${h}\``).join(" ") || "none";
      return `| ${mmss(b.start)}–${mmss(b.end)} | ${say} | ${b.mech} | ${b.cam} | ${b.act} | ${hud} | [SFX: ${b.sfx}] |`;
    });
    return `### ${x.title} (${mmss(from)}–${mmss(to)})\n\n| Timecode | Dialogue + pacing | Mechanic | Camera | Action | HUD | SFX |\n|---|---|---|---|---|---|---|\n${rows.join("\n")}`;
  }).join("\n\n");
  const music = beats.filter((b) => b.music).map((b) => `| ${b.at} | ${b.music![0]} | ${b.music![1]} | ${b.music![2] ?? ""} |`.replace("|  |", "| |").replace(/\|  \|$/, "| |")).join("\n");
  return readFileSync(`${HERE}plan.template.md`, "utf8").replace("{{BEATS}}", () => head).replace("{{MUSIC}}", () => music);
};

const main = async () => {
  const bad = problems();
  if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
  const talk = beats.reduce((t, b) => t + b.speech, 0);
  const lead = beats.filter((b) => b.maxIn).length;
  const words = beats.reduce((t, b) => t + b.lines.reduce((n, l) => n + l.words.split(/\s+/).length, 0), 0);
  console.log(`${beats.length} beats, ${mmss(secs(END))}, average ${(secs(END) / beats.length).toFixed(1)}s, ${words} words, voice ${Math.round((words / 190 * 60 / secs(END)) * 100)}% of the runtime (${Math.round((talk / secs(END)) * 100)}% with gaps), max drawn in ${lead}`);
  console.log(`max off screen: ${beats.filter((b) => !b.maxIn).map((b) => `${b.at} (${b.end - b.start}s)`).join(", ")}`);
  writeFileSync(`${PROJECT}plan.md`, plan());
  if (process.argv.includes("--plan")) return;
  const out = `${PROJECT}storyboard/`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(`${out}panels`, { recursive: true });
  const font = readFileSync("node_modules/@fontsource-variable/baloo-2/files/baloo-2-latin-wght-normal.woff2").toString("base64");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 / 3 });
  for (const b of beats) {
    await page.setContent(`<style>@font-face{font-family:"Baloo 2 Variable";src:url(data:font/woff2;base64,${font});font-weight:400 800}body{margin:0}</style>${renderToStaticMarkup(<Panel b={b} />)}`);
    await page.evaluate("document.fonts.ready");
    const png = (await page.screenshot({ type: "png" })).toString("base64");
    const webp: string = await page.evaluate(`new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0);r(c.toDataURL("image/webp",.86))};i.src="data:image/png;base64,${png}"})`);
    writeFileSync(`${out}panels/${String(b.n).padStart(3, "0")}.webp`, Buffer.from(webp.split(",")[1], "base64"));
  }
  await browser.close();
  const data = beats.map((b) => ({ t: b.start, e: b.end, l: b.lines.map((l) => [l.who, l.words, l.gap === "/.8" ? 1 : 0]), m: b.mech, c: b.cam, a: b.act, s: b.sfx, u: b.music?.[1] ?? "" }));
  const html = readFileSync(`${HERE}page.template.html`, "utf8").replace("/*DATA*/", () => `const BEATS=${JSON.stringify(data).replaceAll("</", "<\\/").replaceAll('},{"t"', '},\n{"t"')};\nconst ACTS=${JSON.stringify(ACTS.map((x) => [secs(x.at), x.title]))};`);
  writeFileSync(`${out}index.html`, html);
};
if (process.argv[1]?.endsWith("build.tsx")) void main();
