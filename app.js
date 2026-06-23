import p5 from "p5";
import { Hsluv } from "hsluv";

import { lerpHsluv } from "./utils/lerp";

export const SIZE = 20;
let cols;
let rows;
let warps = [];
const MARGIN = 40;
const GUTTER = 20;
let shafts = 8;
let threads = 32;
let treadles = 8;
let steps = 32;
let threading;
let drawdown;
let tieUp;
let treadling;
const color1hex = "#FF38F0";
const color2hex = "#680993";
const backgroundThreadColor = "#570088";
// BLACK AND WHITE
// const color1hex = "#000";
// const color2hex = "#000";
// const backgroundThreadColor = "#fff";
const colorSteps = 8;

import Threading from "./components/Threading";
import Drawdown from "./components/DrawDown";
import TieUp from "./components/TieUp";
import Treadling from "./components/Treadling";

const sketch = (p) => {
  p.setup = () => {
    p.createCanvas(
      MARGIN + threads * SIZE + GUTTER + treadles * SIZE + MARGIN,
      MARGIN + shafts * SIZE + GUTTER + steps * SIZE + MARGIN,
    );
    let color1 = new Hsluv();
    color1.hex = color1hex;
    color1.hexToHsluv();
    let color2 = new Hsluv();
    color2.hex = color2hex;
    color2.hexToHsluv();

    const colors = Array(colorSteps)
      .fill(0)
      .map((s, i) => lerpHsluv(color1, color2, i / (colorSteps - 1), p));

    threading = new Threading(p, shafts, threads, MARGIN, MARGIN, colors);
    drawdown = new Drawdown(
      p,
      threads,
      steps,
      MARGIN,
      MARGIN + shafts * SIZE + GUTTER,
      colors,
      backgroundThreadColor,
    );
    tieUp = new TieUp(
      p,
      shafts,
      treadles,
      MARGIN + threads * SIZE + GUTTER,
      MARGIN,
    );
    treadling = new Treadling(
      p,
      steps,
      treadles,
      MARGIN + threads * SIZE + GUTTER,
      MARGIN + shafts * SIZE + GUTTER,
    );
  };

  p.draw = () => {
    p.background(220);
    threading.display();
    drawdown.display();
    tieUp.display();
    treadling.display();
  };

  p.mousePressed = () => {
    if (threading.isInside(p.mouseX, p.mouseY)) {
      threading.clicked(p.mouseX, p.mouseY);
      p.updateDrawdown();
    } else if (tieUp.isInside(p.mouseX, p.mouseY)) {
      tieUp.clicked(p.mouseX, p.mouseY);
      p.updateDrawdown();
    } else if (treadling.isInside(p.mouseX, p.mouseY)) {
      treadling.clicked(p.mouseX, p.mouseY);
      p.updateDrawdown();
    }
  };

  p.updateDrawdown = () => {
    const threadingCells = threading.getCells();
    const treadlingCells = treadling.getCells();
    const tieUpCells = tieUp.getCells();

    for (let i = 0; i < threads; i++) {
      for (let j = 0; j < steps; j++) {
        // First condition any Treadling cell on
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
        // Second Condition: Tie up cell on same column that pedals on
        treadlesColsOn.forEach((tc) => {
          for (let m = 0; m < shafts; m++) {
            if (
              tieUpCells[tc][m].isPainted() &&
              threadingCells[i][m].isPainted()
            ) {
              anyTieUpThread = true;
              drawdown.paint(i, j);
              continue;
            }
          }
        });
        if (!anyTieUpThread) {
          drawdown.unpaint(i, j);
        }
      }
    }
  };
};

new p5(sketch);
