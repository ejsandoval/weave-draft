const lerpHue = (hue1, hue2, amt) => {
  let diff = hue2 - hue1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return (hue1 + diff * amt + 360) % 360;
};

export const lerpHsluv = (color1, color2, amt, p) => {
  let h = lerpHue(color1.hsluv_h, color2.hsluv_h, amt);
  let s = p.lerp(color1.hsluv_s, color2.hsluv_s, amt);
  let l = p.lerp(color1.hsluv_l, color2.hsluv_l, amt);
  return { h, s, l };
};
