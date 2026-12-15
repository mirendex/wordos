// the logo's New Year look: snow heaped against the bottom of the window and a small snowman
// beside it, drawn as a pixel map like the logo itself (see scripts/gen-icons.mjs)
const MAP = `
...KKK....................
...KKK....................
..KKKKK...................
...WWW....................
..WKWKW...................
..WWOWW...................
...RRR....................
..WWWWW...................
.WWWKWWW..................
.WWWWWWW..................
.WWWKWWWKKKKK.............
..WWWWWKWWWWWKK.....KKKK..
KKWWWWWWWWWWWWWKKKKKWWWWKK
WWWWWWWWWWWWWWWWWWWWWWWWWW
ssssssssssssssssssssssssss
`
  .trim()
  .split('\n');

const COLOURS: Record<string, string> = {
  K: '#16151A', // ink, the same as the logo's frame
  W: '#FFFFFF', // snow
  s: '#B8C6DC', // snow in its own shadow
  O: '#F08A2A', // the snowman's nose
  R: '#D9462F', // and scarf
};

// in pixels of the logo, from the top left corner of its box (the window's top left corner): the
// snowman stands left of the window, the snow lies over its bottom edge
export const SNOW_X = -8;
export const SNOW_Y = 8;
export const SNOW_COLS = MAP[0].length;

export const SNOW_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SNOW_COLS} ${MAP.length}" shape-rendering="crispEdges">` +
  MAP.map((row, y) =>
    [...row]
      .map((c, x) =>
        COLOURS[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${COLOURS[c]}"/>` : '',
      )
      .join(''),
  ).join('') +
  '</svg>';
