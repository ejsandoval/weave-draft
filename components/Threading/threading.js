import Cell from "../Cell";
import { SIZE, GAP } from "../../constants";

const NS = "http://www.w3.org/2000/svg";
const STRIDE = SIZE + GAP;

export default class Threading {
  constructor(svg, shafts, threads, x, y, colors = []) {
    this.position = { x, y };
    this.rows = shafts;
    this.cols = threads;
    this.cells = [];

    this.group = document.createElementNS(NS, "g");
    this.group.setAttribute("transform", `translate(${x}, ${y})`);
    svg.appendChild(this.group);

    for (let i = 0; i < this.cols; i++) {
      this.cells[i] = [];
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j] = new Cell(
          this.group,
          STRIDE * i,
          STRIDE * j,
          false,
          true,
          colors[(threads - 1 - i) % colors.length],
        );
      }
    }
  }

  display() {
    for (let i = 0; i < this.cols; i++) {
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j].display();
      }
    }
  }

  getCells() {
    return this.cells;
  }

  getDimensions() {
    return {
      x: this.position.x,
      y: this.position.y,
      w: this.cols * STRIDE,
      h: this.rows * STRIDE,
    };
  }

  isInside(x, y) {
    const d = this.getDimensions();
    return x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h;
  }

  clicked(x, y) {
    for (let i = 0; i < this.cols; i++) {
      for (let j = 0; j < this.rows; j++) {
        if (this.cells[i][j].isInside(x, y, this.position.x, this.position.y)) {
          this.cells[i][j].click();
        }
      }
    }
  }
}
