// Renders the home page mountain scene (components/ink-mountains.tsx) to the
// still used by the share card, app/og-assets/scene.jpg. Re-run it after
// changing the scene so the card keeps matching the site:
//
//   npm i --no-save esbuild @napi-rs/canvas
//   node scripts/render-og-scene.cjs [shaft strength, default 0.55]
//
// It runs the real component code against a Node canvas with reduced motion
// on, so it draws the finished scene with no intro, clouds or birds mid-flight.
const path = require("path");
const fs = require("fs");
const esbuild = require("esbuild");
const { createCanvas } = require("@napi-rs/canvas");

const root = path.join(__dirname, "..");
const src = path.join(root, "components/ink-mountains.tsx");
const out = path.join(root, "app/og-assets/scene.jpg");
const W = 1200, H = 630; // the share card's size
// The light shafts shimmer between 50% and 100% on the site. A still would
// freeze them at full strength and they read as hard stripes, so the card
// draws them softer than that. Pass a number to try another strength.
const SHAFT_STRENGTH = Number(process.argv[2] ?? 0.55);

// Browser globals the scene touches, backed by a real Canvas 2D implementation.
const listeners = {};
let rafCb = null;
global.window = {
  matchMedia: () => ({ matches: true }), // reduced motion: draw the finished scene, no intro
  devicePixelRatio: 1,
  innerWidth: W, innerHeight: H, scrollY: 0,
  addEventListener: (t, f) => { listeners[t] = f; },
  removeEventListener: () => {},
  setTimeout, clearTimeout,
};
global.requestAnimationFrame = (cb) => { rafCb = cb; return 1; };
global.cancelAnimationFrame = () => {};
const makeCanvas = (w = 300, h = 150) => {
  const c = createCanvas(w, h);
  c.style = {};
  return c;
};
global.document = {
  createElement: () => makeCanvas(),
  documentElement: { style: { setProperty: () => {} } },
  addEventListener: () => {}, removeEventListener: () => {},
};

const bundle = esbuild.buildSync({
  entryPoints: [src], bundle: true, write: false, platform: "node", format: "cjs",
  jsx: "automatic", loader: { ".tsx": "tsx" },
  external: ["react", "react/jsx-runtime"],
});
const code = bundle.outputFiles[0].text.replace(
  /const shimmer = reduced \? 1 :/,
  `const shimmer = reduced ? ${SHAFT_STRENGTH} :`,
);
if (!code.includes(`reduced ? ${SHAFT_STRENGTH} :`)) throw new Error("couldn't find the shaft shimmer in ink-mountains.tsx");
const mod = { exports: {} };
// Just enough of React for the component to run its effect outside a renderer.
const refs = [];
const effects = [];
const react = {
  useRef: (v) => { const r = { current: v }; refs.push(r); return r; },
  useEffect: (fn) => { effects.push(fn); },
};
const jsxRuntime = { jsx: () => null, jsxs: () => null, Fragment: "fragment" };
const shimRequire = (name) =>
  name === "react" ? react : name === "react/jsx-runtime" ? jsxRuntime : require(name);
new Function("module", "exports", "require", code)(mod, mod.exports, shimRequire);

mod.exports.InkMountains({ seed: 7, active: true });
const canvas = makeCanvas(W, H);
canvas.parentElement = { clientWidth: W, clientHeight: H };
refs[0].current = canvas; // canvasRef
for (const fx of effects) fx();

// Run enough frames for every layer to settle.
let t = 0;
for (let i = 0; i < 30 && rafCb; i++) { t += 400; const cb = rafCb; rafCb = null; cb(t); }

fs.writeFileSync(out, canvas.toBuffer("image/jpeg", 88));
console.log("wrote", out, fs.statSync(out).size, "bytes");
