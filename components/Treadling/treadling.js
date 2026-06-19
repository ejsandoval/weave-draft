import Cell from "../Cell";

import { SIZE } from "../../app";

export default class Treadling {
  constructor(p, steps, treadles, x, y) {
    this.p = p;
    this.position = this.p.createVector(x, y);
    this.rows = steps;
    this.cols = treadles;
    this.cells = [];
    for (let i = 0; i < this.cols; i++) {
      this.cells[i] = [];
      for (let j = 0; j < this.rows; j++) {
        this.cells[i][j] = new Cell(this.p, SIZE * i, SIZE * j);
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

  getCells() {
    return this.cells;
  }

  getDimensions() {
    return {
      x: this.position.x,
      y: this.position.y,
      w: this.cols * SIZE,
      h: this.rows * SIZE,
    };
  }

  isInside(x, y) {
    let dimensions = this.getDimensions();
    if (
      x > dimensions.x &&
      x < dimensions.x + dimensions.w &&
      y > dimensions.y &&
      y < dimensions.y + dimensions.h
    )
      return true;
    else return false;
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
