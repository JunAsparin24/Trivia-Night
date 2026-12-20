/* =========================================================
   theme.js — Applies the theme color (css/theme.css).

   Shared by the game, the players' buzzer page and the host's
   phone. The color is set by THEME_COLOR in questions.js; the
   phones get it from the buzzer server.

   A theme is { hue, saturation, lightness } (0–360, 0–100, 0–100),
   or null for the original red.
   ========================================================= */

// The original red, #711a26
const THEME_BASE = { hue: 352.3, saturation: 62.7, lightness: 27.25 };

// The brightness slider's range: darker or brighter than this and the
// cream text gets hard to read
const THEME_MIN_LIGHTNESS = 14;
const THEME_MAX_LIGHTNESS = 45;

let appliedThemeKey = null; // the phones check in often: only redo it when the color changes

function applyTheme(theme) {
  const key = JSON.stringify(theme);
  if (key === appliedThemeKey) return;
  appliedThemeKey = key;

  const { hue, saturation, lightness } = theme || THEME_BASE;
  const root = document.documentElement.style;
  const light = Math.max(THEME_MIN_LIGHTNESS, Math.min(THEME_MAX_LIGHTNESS, lightness));

  root.setProperty("--theme-hue-shift", `${hue - THEME_BASE.hue}deg`);
  root.setProperty("--theme-saturation", String(saturation / THEME_BASE.saturation));
  root.setProperty("--theme-lighten", `${Math.max(0, light - THEME_BASE.lightness)}%`);
  root.setProperty("--theme-darken", `${Math.max(0, THEME_BASE.lightness - light)}%`);

  // The phone's browser bar, too
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) themeColorMeta.content = themeColorCss(theme);
}

// The theme's main color as CSS, e.g. "hsl(352, 63%, 27%)"
function themeColorCss(theme) {
  const { hue, saturation, lightness } = theme || THEME_BASE;
  return `hsl(${Math.round(hue)}, ${Math.round(saturation)}%, ${Math.round(lightness)}%)`;
}

// A theme from somewhere else (the server, browser storage): checked, or null
function cleanTheme(theme) {
  if (!theme || ![theme.hue, theme.saturation, theme.lightness].every(Number.isFinite)) return null;
  return {
    hue: ((theme.hue % 360) + 360) % 360,
    saturation: Math.max(0, Math.min(100, theme.saturation)),
    lightness: Math.max(THEME_MIN_LIGHTNESS, Math.min(THEME_MAX_LIGHTNESS, theme.lightness)),
  };
}

// A color like "#1a4f71" as a theme (null if it isn't one)
function themeFromHex(hex) {
  const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!match) return null;
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(match[1].slice(start, start + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const delta = max - min;
  let hue = 0;
  let saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
  }
  return cleanTheme({ hue, saturation: saturation * 100, lightness: lightness * 100 });
}
