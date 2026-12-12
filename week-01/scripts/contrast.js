// Checks WCAG AA (4.5:1) for every text/background pair used by the dashboard.
const lum = (hex) => {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const ink = "#4a2338", muted = "#6e3a55", onRose = "#2b0a1a", errInk = "#7a1f38";
const pairs = [
  ["body text on blush", ink, "#ffd6e0"],
  ["body text on cream", ink, "#fff8f0"],
  ["text on mint", ink, "#c8f0e0"],
  ["text on lavender", ink, "#e3d7ff"],
  ["muted text on cream", muted, "#fff8f0"],
  ["muted text on blush", muted, "#ffd6e0"],
  ["button text on rose", onRose, "#e0607e"],
  ["error text on soft rose", errInk, "#ffe4ea"],
  ["link on cream", "#a3294b", "#fff8f0"],
  ["link on mint", "#a3294b", "#c8f0e0"],
];
let ok = true;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  if (r < 4.5) ok = false;
  console.log(`${r >= 4.5 ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1  ${name} (${fg} on ${bg})`);
}
// Non-text (focus ring) needs 3:1 against the surface it sits on.
for (const bg of ["#fff8f0", "#ffd6e0"]) {
  const r = Math.max(ratio("#e0607e", bg), ratio(ink, bg));
  console.log(`${r >= 3 ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1  focus ring (rose + plum) on ${bg}`);
  if (r < 3) ok = false;
}
process.exit(ok ? 0 : 1);
