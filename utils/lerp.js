const lerp = (a, b, t) => a + (b - a) * t;

const lerpHue = (hue1, hue2, amt) => {
  let diff = hue2 - hue1;
  if (Math.abs(diff) > 180) {
    if (hue2 > hue1) hue1 += 360;
    else hue2 += 360;
  }
  return lerp(hue1, hue2, amt) % 360;
};

export const lerpHsluv = (color1, color2, amt) => {
  let h = lerpHue(color1.hsluv_h, color2.hsluv_h, amt);
  let s = lerp(color1.hsluv_s, color2.hsluv_s, amt);
  let l = lerp(color1.hsluv_l, color2.hsluv_l, amt);
  return { h, s, l };
};
