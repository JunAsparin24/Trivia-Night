/* =========================================================
   christmas.js — The string of twinkling lights across the top
   of the screen (styled in christmas.css). Bulbs cycle red,
   green, gold and blue, each twinkling at its own pace.
   ========================================================= */

const XMAS_BULB_COLORS = ["#ff3b3b", "#35d16f", "#ffd24a", "#4aa8ff"];
const XMAS_BULB_SPACING = 54; // px, matches the wire in christmas.css

function buildChristmasLights() {
  let lights = document.querySelector(".xmas-lights");
  if (!lights) {
    lights = document.createElement("div");
    lights.className = "xmas-lights";
    lights.setAttribute("aria-hidden", "true");
    document.body.appendChild(lights);
  }

  const count = Math.ceil(window.innerWidth / XMAS_BULB_SPACING) + 1;
  if (lights.childElementCount === count) return;
  lights.replaceChildren();

  for (let i = 0; i < count; i++) {
    const bulb = document.createElement("span");
    bulb.className = "xmas-bulb";
    bulb.style.setProperty("--bulb", XMAS_BULB_COLORS[i % XMAS_BULB_COLORS.length]);
    bulb.style.setProperty("--twinkle", `${(1.2 + Math.random() * 1.8).toFixed(2)}s`);
    bulb.style.setProperty("--twinkle-delay", `${(-Math.random() * 3).toFixed(2)}s`);
    lights.appendChild(bulb);
  }
}

buildChristmasLights();
window.addEventListener("resize", buildChristmasLights);
