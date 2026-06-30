import { SIZE } from "../../constants";
import { formatHex } from "culori";

const NS = "http://www.w3.org/2000/svg";

export default class DrawdownCell {
  constructor(
    group,
    x,
    y,
    filled = false,
    showBorder = true,
    c = { h: 0, s: 0, l: 0 },
    bgC,
    type = "rect",
  ) {
    this.x = x;
    this.y = y;
    this.filled = filled;
    this.showBorder = showBorder;
    this.bgC = bgC || "#ffffff";
    this.type = type;
    this._suppressFill = false;
    this.c = formatHex(c);
  }

  click() {
    this.filled = !this.filled;
    this.display();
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

  setSuppressFill(v) {
    this._suppressFill = v;
  }

  display() {
    const showFill = this.filled && !this._suppressFill;
    showFill && this.shape.setAttribute("fill", this.c);
  }

  isInside(x, y, distX, distY) {
    const px = x - distX;
    const py = y - distY;
    return (
      px > this.x && px < this.x + SIZE && py > this.y && py < this.y + SIZE
    );
  }
}
