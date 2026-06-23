import { SIZE } from "../../app";
import { Hsluv } from "hsluv";

export default class Cell {
  constructor(
    p,
    x,
    y,
    filled = false,
    showBorder = true,
    c = { h: 0, s: 0, l: 0 },
    bgC,
    type = "rect",
  ) {
    this.p = p;
    this.position = this.p.createVector(x, y);
    this.filled = filled;
    this.showBorder = showBorder;
    const color = new Hsluv();
    color.hsluv_h = c.h;
    color.hsluv_s = c.s;
    color.hsluv_l = c.l;
    color.hsluvToHex();
    this.c = this.p.color(color.hex);
    this.bgC = bgC;
    this.type = type;
  }

  click() {
    this.filled = !this.filled;
  }

  paint() {
    this.filled = true;
  }

  unpaint() {
    this.filled = false;
  }

  isPainted() {
    return this.filled;
  }

  display() {
    this.p.fill(255);
    this.bgC && this.p.fill(this.p.color(this.bgC));
    !this.showBorder && this.p.noStroke();
    if (this.filled) this.p.fill(this.c);
    if (this.type === "rect") {
      this.p.rect(this.position.x, this.position.y, SIZE, SIZE);
    } else {
      this.p.fill(this.p.color(this.bgC));
      this.p.rect(this.position.x, this.position.y, SIZE, SIZE);
      if (this.filled) this.p.fill(this.c);
      this.p.ellipse(
        this.position.x + SIZE / 2,
        this.position.y + SIZE / 2,
        SIZE,
        SIZE,
      );
    }
    this.p.noFill();
  }

  isInside(x, y, distX, distY) {
    if (
      x - distX > this.position.x &&
      x - distX < this.position.x + SIZE &&
      y - distY > this.position.y &&
      y - distY < this.position.y + SIZE
    ) {
      return true;
    } else return false;
  }
}
