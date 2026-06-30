import { converter, interpolate, interpolatorLinear, formatHex } from "culori";
import { SIZE, GAP } from "./constants";

const MARGIN = 40;
const GUTTER = 20;
const shafts = 4;
const threads = 10;
const treadles = 4;
const steps = 4;
const color1hex = "#4B34FF";
const color2hex = "#FFB095";
// const color1hex = "#000";
// const color2hex = "#000";
// const color1hex = "#587034";
// const color2hex = "#5E4A8A";
const backgroundThreadColor = "#fff";
const colorSteps = 10;

import Threading from "./components/Threading";
import Drawdown from "./components/DrawDown";
import TieUp from "./components/TieUp";
import Treadling from "./components/Treadling";

const NS = "http://www.w3.org/2000/svg";

const STRIDE = SIZE + GAP;
const svgWidth =
  MARGIN + threads * STRIDE + GUTTER + treadles * STRIDE + MARGIN;
const svgHeight = MARGIN + shafts * STRIDE + GUTTER + steps * STRIDE + MARGIN;

const svg = document.createElementNS(NS, "svg");
svg.setAttribute("width", svgWidth);
svg.setAttribute("height", svgHeight);

const bg = document.createElementNS(NS, "rect");
bg.setAttribute("width", svgWidth);
bg.setAttribute("height", svgHeight);
bg.setAttribute("fill", "#dcdcdc");
svg.appendChild(bg);

document.getElementById("canvas-container").appendChild(svg);

let oklch = converter("oklch");
let color1 = oklch(color1hex);
let color2 = oklch(color2hex);

console.log(color1, color2);
let colorInterpolator = interpolate([color1, color2], "oklch", {
  h: interpolatorLinear,
  mode: "longer",
});
const colors = Array(colorSteps)
  .fill(0)
  .map((_, i) => formatHex(colorInterpolator(i / (colorSteps - 1))));

const threading = new Threading(svg, shafts, threads, MARGIN, MARGIN, colors);
const drawdown = new Drawdown(
  svg,
  threads,
  steps,
  MARGIN,
  MARGIN + shafts * STRIDE + GUTTER,
  colors,
  backgroundThreadColor,
);
const tieUp = new TieUp(
  svg,
  shafts,
  treadles,
  MARGIN + threads * STRIDE + GUTTER,
  MARGIN,
);
const treadling = new Treadling(
  svg,
  steps,
  treadles,
  MARGIN + threads * STRIDE + GUTTER,
  MARGIN + shafts * STRIDE + GUTTER,
);

function updateDrawdown() {
  const threadingCells = threading.getCells();
  const treadlingCells = treadling.getCells();
  const tieUpCells = tieUp.getCells();

  for (let i = 0; i < threads; i++) {
    for (let j = 0; j < steps; j++) {
      let anyTreadleOn = false;
      let treadlesColsOn = [];
      for (let m = 0; m < treadles; m++) {
        if (treadlingCells[m][j].isPainted()) {
          anyTreadleOn = true;
          treadlesColsOn.push(m);
        }
      }
      if (!anyTreadleOn) {
        drawdown.paint(i, j);
        continue;
      }
      let anyTieUpThread = false;
      treadlesColsOn.forEach((tc) => {
        for (let m = 0; m < shafts; m++) {
          if (
            tieUpCells[tc][m].isPainted() &&
            threadingCells[i][m].isPainted()
          ) {
            anyTieUpThread = true;
            drawdown.paint(i, j);
          }
        }
      });
      if (!anyTieUpThread) {
        drawdown.unpaint(i, j);
      }
    }
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "c") drawdown.toggleContinuousRowMode();
  if (e.key === "v") drawdown.toggleContinuousColMode();
});

svg.addEventListener("click", (e) => {
  const rect = svg.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (threading.isInside(x, y)) {
    threading.clicked(x, y);
    updateDrawdown();
  } else if (tieUp.isInside(x, y)) {
    tieUp.clicked(x, y);
    updateDrawdown();
  } else if (treadling.isInside(x, y)) {
    treadling.clicked(x, y);
    updateDrawdown();
  }
});
