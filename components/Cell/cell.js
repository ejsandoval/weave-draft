import { SIZE } from "../../constants";
import { Hsluv } from "hsluv";

const NS = "http://www.w3.org/2000/svg";

export default class Cell {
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

    const color = new Hsluv();
    color.hsluv_h = c.h;
    color.hsluv_s = c.s;
    color.hsluv_l = c.l;
    color.hsluvToHex();
    this.c = color.hex;

    if (type !== "rect") {
      this.bgRect = document.createElementNS(NS, "rect");
      this.bgRect.setAttribute("x", x);
      this.bgRect.setAttribute("y", y);
      this.bgRect.setAttribute("width", SIZE);
      this.bgRect.setAttribute("height", SIZE);
      this.bgRect.setAttribute("fill", this.bgC);
      this.bgRect.setAttribute("stroke", "none");
      group.appendChild(this.bgRect);

      this.shape = document.createElementNS(NS, "ellipse");
      this.shape.setAttribute("cx", x + SIZE / 2);
      this.shape.setAttribute("cy", y + SIZE / 2);
      this.shape.setAttribute("rx", SIZE / 2);
      this.shape.setAttribute("ry", SIZE / 2);
      this.shape.setAttribute("stroke", "none");
      group.appendChild(this.shape);
    } else {
      this.shape = document.createElementNS(NS, "rect");
      this.shape.setAttribute("x", x);
      this.shape.setAttribute("y", y);
      this.shape.setAttribute("width", SIZE);
      this.shape.setAttribute("height", SIZE);
      if (showBorder) {
        this.shape.setAttribute("stroke", "#ccc");
        this.shape.setAttribute("stroke-width", "0.5");
      } else {
        this.shape.setAttribute("stroke", "none");
      }
      group.appendChild(this.shape);
    }

    this.display();
  }

  click() {
    this.filled = !this.filled;
    this.display();
  }

  paint() {
    this.filled = true;
    this.display();
  }

  unpaint() {
    this.filled = false;
    this.display();
  }

  isPainted() {
    return this.filled;
  }

  setSuppressFill(v) {
    this._suppressFill = v;
    this.display();
  }

  display() {
    const showFill = this.filled && !this._suppressFill;
    this.shape.setAttribute("fill", showFill ? this.c : this.bgC);
  }

  isInside(x, y, distX, distY) {
    const px = x - distX;
    const py = y - distY;
    return (
      px > this.x && px < this.x + SIZE && py > this.y && py < this.y + SIZE
    );
  }
}
