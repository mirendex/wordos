// where a newly opened window goes and how big it is (ui/windows.ts). On a phone (narrower than
// 760 css px) every window fills the screen through CSS, so this matters for wider screens: a
// computer's, where the usual 480 by 460 window is right, and a tablet's, where that window is a
// small box in one corner of a big touch screen, so it opens larger and nearer the middle

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

// n is how many windows are open already, for the cascade; touch is a screen worked by finger
export function openBox(vw: number, vh: number, n: number, touch: boolean, short = false): Box {
  const baseH = short ? 320 : 460;
  let w = 480;
  let h = baseH;
  if (touch) {
    w = Math.round(Math.min(760, Math.max(480, vw * 0.62)));
    h = short ? 320 : Math.round(Math.min(860, Math.max(460, vh * 0.78)));
  }
  // never larger than the screen, nor smaller than a window can be
  w = Math.max(280, Math.min(w, vw));
  h = Math.max(200, Math.min(h, vh));
  const step = n % 6;
  let x = 40 + step * 26;
  let y = 24 + step * 22;
  if (touch) {
    x = Math.round((vw - w) / 2) + (step - 2) * 26;
    y = Math.round((vh - h) / 3) + (step - 2) * 22;
  }
  x = Math.max(0, Math.min(x, vw - w));
  y = Math.max(0, Math.min(y, vh - h));
  return { x, y, w, h };
}
