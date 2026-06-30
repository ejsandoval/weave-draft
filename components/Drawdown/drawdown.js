import DrawdownCell from "../DrawdownCell";
import { SIZE, GAP } from "../../constants";

const NS = "http://www.w3.org/2000/svg";
const STRIDE = SIZE + GAP;


export default class Drawdown {
  constructor(svg, threads, steps, x, y, colors, backgroundColor) {
    this.position = { x, y };
    this.cols = threads;
    this.rows = steps;
    this.cells = [];

    this.group = document.createElementNS(NS, "g");
    this.group.setAttribute("transform", `translate(${x}, ${y})`);
    svg.appendChild(this.group);

    this.colX = Array.from({ length: this.cols }, (_, i) => STRIDE * i);
    this.origColX = [...this.colX];
    this.baseGaps = Array.from({ length: this.cols - 1 }, () => GAP);
    this.currentGaps = [...this.baseGaps];
    this.hoveredGap = -1;
    this.animFrameId = null;
    this.svg = svg;

    for (let i = 0; i < this.cols; i++) {
      this.cells[i] = [];
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j] = new DrawdownCell(
          this.group,
          this.colX[i],
          STRIDE * j,
          true,
          false,
          colors[(threads - 1 - i) % colors.length],
          backgroundColor,
        );
      }
    }

    this.continuousColMode = false;
    this.continuousColGroup = document.createElementNS(NS, "g");
    this.continuousColGroup.style.display = "none";
    this.group.appendChild(this.continuousColGroup);

    this.continuousRowMode = false;
    this.continuousRowGroup = document.createElementNS(NS, "g");
    this.continuousRowGroup.style.display = "none";
    this.group.appendChild(this.continuousRowGroup);

    this.columnOverlays = [];
    this.overlayGroup = document.createElementNS(NS, "g");
    this.group.appendChild(this.overlayGroup);
    this.colGroups = [];
    for (let i = 0; i < this.cols; i++) {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("transform", `translate(${this.colX[i]}, 0)`);
      this.overlayGroup.appendChild(g);
      this.colGroups[i] = g;
    }
    for (let i = 0; i < this.cols; i++) this.refreshColumnRuns(i);

    this.rowOverlays = [];
    this.horizontalOverlayGroup = document.createElementNS(NS, "g");
    this.group.appendChild(this.horizontalOverlayGroup);
    for (let j = 0; j < this.rows; j++) this.refreshRowRuns(j);

    this.setupHoverAnimation();
  }

  display() {
    for (let i = 0; i < this.cols; i++) {
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j].display();
      }
    }
  }

  paint(i, j) {
    this.cells[i][j].paint();
    this.refreshColumnRuns(i);
    this.refreshRowRuns(j);
  }

  unpaint(i, j) {
    this.cells[i][j].unpaint();
    this.refreshColumnRuns(i);
    this.refreshRowRuns(j);
  }

  refreshRowRuns(row) {
    if (this.rowOverlays[row]) {
      this.rowOverlays[row].forEach((el) => el.remove());
    }
    this.rowOverlays[row] = [];

    let i = 0;
    while (i < this.cols) {
      if (!this.cells[i][row].isPainted()) {
        const startCol = i;
        const bgColor = this.cells[i][row].bgC;
        while (i < this.cols && !this.cells[i][row].isPainted()) i++;
        const runLength = i - startCol;
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", this.colX[startCol]);
        rect.setAttribute("y", STRIDE * row);
        rect.setAttribute("width", this.colX[startCol + runLength - 1] + SIZE - this.colX[startCol]);
        rect.setAttribute("height", SIZE);
        rect.setAttribute("fill", bgColor);
        rect.setAttribute("stroke", "none");
        rect._startCol = startCol;
        rect._runLength = runLength;
        this.horizontalOverlayGroup.appendChild(rect);
        this.rowOverlays[row].push(rect);
      } else {
        i++;
      }
    }
  }

  refreshAllContinuousRows() {
    while (this.continuousRowGroup.firstChild) {
      this.continuousRowGroup.removeChild(this.continuousRowGroup.firstChild);
    }
    const lineH = SIZE;
    const totalW = this.colX[this.cols - 1] + SIZE;
    for (let j = 0; j < this.rows; j++) {
      const bgColor = this.cells[0][j].bgC;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", 0);
      rect.setAttribute("y", STRIDE * j + (SIZE - lineH) / 2);
      rect.setAttribute("width", totalW);
      rect.setAttribute("height", lineH);
      rect.setAttribute("fill", bgColor);
      rect.setAttribute("stroke", "none");
      this.continuousRowGroup.appendChild(rect);
    }
  }

  refreshDisplayState() {
    const r = this.continuousRowMode;
    const c = this.continuousColMode;
    this.continuousRowGroup.style.display = r ? "" : "none";
    this.continuousColGroup.style.display = c ? "" : "none";
    // col-only: hide ON pills, show OFF pills on top of col bars
    // row-only or dual: show ON pills on top of row bars, hide OFF pills
    this.overlayGroup.style.display = (!c || r) ? "" : "none";
    this.horizontalOverlayGroup.style.display = (c && !r) ? "" : "none";
  }

  toggleContinuousRowMode() {
    this.continuousRowMode = !this.continuousRowMode;
    if (this.continuousRowMode) this.refreshAllContinuousRows();
    this.refreshDisplayState();
  }

  refreshAllContinuousColumns() {
    while (this.continuousColGroup.firstChild) {
      this.continuousColGroup.removeChild(this.continuousColGroup.firstChild);
    }
    const totalH = SIZE + (this.rows - 1) * STRIDE;
    for (let i = 0; i < this.cols; i++) {
      const color = this.cells[i][0].c;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", this.colX[i]);
      rect.setAttribute("y", 0);
      rect.setAttribute("width", SIZE);
      rect.setAttribute("height", totalH);
      rect.setAttribute("fill", color);
      rect.setAttribute("stroke", "none");
      this.continuousColGroup.appendChild(rect);
    }
  }

  toggleContinuousColMode() {
    this.continuousColMode = !this.continuousColMode;
    if (this.continuousColMode) this.refreshAllContinuousColumns();
    this.refreshDisplayState();
  }

  refreshColumnRuns(col) {
    if (this.columnOverlays[col]) {
      this.columnOverlays[col].forEach((el) => el.remove());
    }
    this.columnOverlays[col] = [];

    for (let j = 0; j < this.rows; j++) {
      this.cells[col][j].setSuppressFill(false);
    }

    let j = 0;
    while (j < this.rows) {
      if (this.cells[col][j].isPainted()) {
        const startRow = j;
        const color = this.cells[col][j].c;
        while (j < this.rows && this.cells[col][j].isPainted()) {
          this.cells[col][j].setSuppressFill(true);
          j++;
        }
        const runLength = j - startRow;
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", 0);
        rect.setAttribute("y", STRIDE * startRow);
        rect.setAttribute("width", SIZE);
        rect.setAttribute("height", SIZE + (runLength - 1) * STRIDE);
        rect.setAttribute("fill", color);
        rect.setAttribute("stroke", "none");
        this.colGroups[col].appendChild(rect);
        this.columnOverlays[col].push(rect);
      } else {
        j++;
      }
    }
  }

  setupHoverAnimation() {
    this.svg.addEventListener("mousemove", (e) => {
      const rect = this.svg.getBoundingClientRect();
      const localX = e.clientX - rect.left - this.position.x;
      const localY = e.clientY - rect.top - this.position.y;
      const totalH = SIZE + (this.rows - 1) * STRIDE;
      let hovered = -1;
      if (localY >= 0 && localY <= totalH) {
        for (let i = 0; i < this.cols - 1; i++) {
          if (localX > this.origColX[i] + SIZE && localX < this.origColX[i + 1]) {
            hovered = i;
            break;
          }
        }
      }
      this.setHoveredGap(hovered);
    });
    this.svg.addEventListener("mouseleave", () => this.setHoveredGap(-1));
  }

  setHoveredGap(i) {
    if (this.hoveredGap !== i) {
      this.hoveredGap = i;
      this.startAnimation();
    }
  }

  startAnimation() {
    if (this.animFrameId !== null) return;
    const tick = () => {
      let needsMore = false;
      for (let i = 0; i < this.cols - 1; i++) {
        const target = i === this.hoveredGap ? 0 : this.baseGaps[i];
        const delta = target - this.currentGaps[i];
        if (Math.abs(delta) > 0.05) {
          this.currentGaps[i] += delta * 0.2;
          needsMore = true;
        } else {
          this.currentGaps[i] = target;
        }
      }
      this.recomputeColX();
      this.updateColPositions();
      if (needsMore) {
        this.animFrameId = requestAnimationFrame(tick);
      } else {
        this.animFrameId = null;
      }
    };
    this.animFrameId = requestAnimationFrame(tick);
  }

  recomputeColX() {
    this.colX[0] = 0;
    for (let i = 1; i < this.cols; i++) {
      this.colX[i] = this.colX[i - 1] + SIZE + this.currentGaps[i - 1];
    }
  }

  updateColPositions() {
    for (let i = 0; i < this.cols; i++) {
      this.colGroups[i].setAttribute("transform", `translate(${this.colX[i]}, 0)`);
    }
    for (let j = 0; j < this.rows; j++) {
      if (!this.rowOverlays[j]) continue;
      for (const rect of this.rowOverlays[j]) {
        const x = this.colX[rect._startCol];
        rect.setAttribute("x", x);
        rect.setAttribute("width", this.colX[rect._startCol + rect._runLength - 1] + SIZE - x);
      }
    }
    if (this.continuousColMode) {
      const bars = this.continuousColGroup.children;
      for (let i = 0; i < this.cols; i++) {
        bars[i].setAttribute("x", this.colX[i]);
      }
    }
    if (this.continuousRowMode) {
      const totalW = this.colX[this.cols - 1] + SIZE;
      const bars = this.continuousRowGroup.children;
      for (let j = 0; j < bars.length; j++) {
        bars[j].setAttribute("width", totalW);
      }
    }
  }
}
