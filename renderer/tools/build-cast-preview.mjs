// npm run cast:page. Builds assets/rigs/cast_preview.html: one file, works offline.
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const out = await build({
  entryPoints: ["src/cast-preview/page.tsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const font = readFileSync("node_modules/@fontsource-variable/baloo-2/files/baloo-2-latin-wght-normal.woff2").toString("base64");
const css = `
@font-face{font-family:"Baloo 2 Variable";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:400 800}
*{box-sizing:border-box}
body{margin:0;color-scheme:light;background:#EFECE4;color:#1A1D24;font:500 17px/1.4 "Baloo 2 Variable",sans-serif}
.inspect{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,1fr);gap:32px;max-width:1500px;margin:auto;padding:24px;min-height:92vh;align-items:center}
.inspect svg{width:100%;max-height:88vh;touch-action:pan-y;cursor:grab;user-select:none}
.inspect svg:active{cursor:grabbing}
h1{font-size:44px;line-height:1;margin:0}h2{font-size:19px;margin:20px 0 6px}p{margin:8px 0 16px}
.row{display:flex;flex-wrap:wrap;gap:8px}
button{font:inherit;font-weight:600;min-height:44px;padding:6px 15px;border:2px solid #1A1D24;border-radius:12px;background:#FBFAF6;color:inherit;cursor:pointer}
button:hover{background:#fff}button[aria-pressed=true]{background:#1A1D24;color:#fff}
:focus-visible{outline:3px solid #0096C7;outline-offset:3px}
label{display:grid;grid-template-columns:90px 60px 1fr;align-items:center;margin-top:14px;font-weight:600}
input[type=range]{width:100%;height:32px;accent-color:#E63946}
.check{display:flex;gap:10px;min-height:44px}.check input{width:22px;height:22px;accent-color:#1A1D24}
.chips{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:14px}.chips span{display:flex;align-items:center;gap:7px}.chips i{width:26px;height:26px;border-radius:7px;border:2px solid #1A1D2466}
.board{overflow-x:auto;padding:12px}.board svg{min-width:1500px;height:auto!important}
@media(max-width:800px){.inspect{grid-template-columns:minmax(0,1fr);padding:14px;gap:8px}.inspect svg{max-height:56vh}}
`;
const js = out.outputFiles[0].text.replaceAll("</script", "<\\/script");
writeFileSync("../assets/rigs/cast_preview.html", `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cast preview</title><meta name="claude:search" content="Character sheet for a cast of six stick figure cartoon characters. Pick a character, drag to turn them, change face, pose, squash and hat lift, or see the black silhouette. Below is the full board with turnaround, line-up with heights, faces, props and colours."><style>${css}</style><div id="root"></div><script>${js}</script></html>`);
