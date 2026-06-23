import Cell from "../Cell";

import { SIZE } from "../../app";

export default class Drawdown {
  constructor(p, threads, steps, x, y, colors, backgroundColor) {
    this.p = p;
    this.position = this.p.createVector(x, y);
    this.cols = threads;
    this.rows = steps;
    this.cells = [];
    for (let i = 0; i < this.cols; i++) {
      this.cells[i] = [];
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j] = new Cell(
          this.p,
          SIZE * i,
          SIZE * j,
          true,
          false,
          colors[(threads - 1 - i) % colors.length],
          backgroundColor,
        );
      }
    }
  }

  display() {
    this.p.push();
    this.p.translate(this.position.x, this.position.y);
    for (let i = 0; i < this.cols; i++) {
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j].display();
      }
    }
    this.p.pop();
  }

  paint(i, j) {
    this.cells[i][j].paint();
  }
  unpaint(i, j) {
    this.cells[i][j].unpaint();
  }
}
