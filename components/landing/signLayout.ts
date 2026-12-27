// Works out where every part of the sign goes on this screen, in pixels.

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Tile extends Box {
  opacity: number;
}

interface OpenLetter {
  frame: Box & { borderRadius: number };
  window: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    borderRadius: number;
  };
  tiles: Tile[];
  // Size of the initials
  size: number;
}

export interface SignLayout {
  R: Box;
  M: Box;
  first: OpenLetter;
  second: OpenLetter;
}

const TILES = 6;
const NAV = 84;

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  width,
  height,
});

const openLetter = (
  frame: Box,
  thickness: number,
  borderRadius: number,
  tiles: Tile[],
  size: number,
): OpenLetter => ({
  frame: { ...frame, borderRadius },
  window: {
    left: thickness,
    top: thickness,
    right: thickness,
    bottom: thickness,
    borderRadius: Math.max(borderRadius - thickness, 3),
  },
  tiles,
  size,
});

// People side by side. The others wait where they will appear.
const row = (count: number, width: number, height: number, isPhone: boolean) => {
  const gap = count > 1 ? 4 : 0;
  const each = (width - gap * (count - 1)) / count;
  const columns = isPhone ? 2 : 3;
  const rows = TILES / columns;

  return Array.from({ length: TILES }, (_, i): Tile =>
    i < count
      ? { ...box(i * (each + gap), 0, each, height), opacity: 1 }
      : {
          ...box(
            ((i % columns) * width) / columns,
            (Math.floor(i / columns) * height) / rows,
            width / columns,
            height / rows,
          ),
          opacity: 0,
        },
  );
};

export const getSignLayouts = (
  width: number,
  height: number,
  captionHeight: number,
) => {
  const isPhone = width < 760 && height >= 500;
  const margin = Math.max(width * 0.04, 20);
  const inner = width - 2 * margin;
  const room = height - NAV - captionHeight - Math.max(height * 0.05, 22);

  // On phones the word stands on two lines: RO and OM
  const h = Math.max(
    isPhone
      ? Math.min(inner / 1.98, (room - 34) / 2.06)
      : Math.min(inner / 3.77, room * 0.86),
    60,
  );
  const gap = h * 0.06;
  const thickness = h * 0.24;
  const oWidth = h * 0.86;
  const round = oWidth / 2;
  const top = isPhone
    ? NAV + Math.max(0, (room - h * 2 - gap) / 2)
    : NAV + (room - h) / 2;
  const secondLine = isPhone ? top + h + gap : top;
  const hole = h - 2 * thickness;

  const oHole = oWidth - 2 * thickness;
  const one = row(1, oHole, hole, isPhone);
  const oLeft = margin + h * 0.8 + gap;
  const secondLeft = isPhone ? margin : oLeft + oWidth + gap;
  const word: SignLayout = {
    R: box(margin, top, h * 0.8, h),
    first: openLetter(box(oLeft, top, oWidth, h), thickness, round, one, oHole * 0.6),
    second: openLetter(
      box(secondLeft, secondLine, oWidth, h),
      thickness,
      round,
      one,
      oHole * 0.6,
    ),
    M: box(secondLeft + oWidth + gap, secondLine, h * 1.04, h),
  };

  const wide = isPhone ? inner : (inner - gap) / 2;
  const wideHole = wide - 2 * thickness;
  const two = row(2, wideHole, hole, isPhone);
  const size = Math.min(wideHole / 2, hole) * 0.5;
  const joined: SignLayout = {
    R: box(-h * 1.2, top, h * 0.8, h),
    first: openLetter(box(margin, top, wide, h), thickness, round, two, size),
    second: openLetter(
      box(isPhone ? margin : margin + wide + gap, secondLine, wide, h),
      thickness,
      round,
      two,
      size,
    ),
    M: box(width + h * 0.3, secondLine, h * 1.04, h),
  };

  // The second O becomes the frame of the meeting
  const frame = isPhone ? 12 : 20;
  const meetingHeight = height - 80 - Math.max(margin * 0.6, 18);
  const screenWidth = inner - 2 * frame;
  const top0 = 54;
  const area = meetingHeight - 2 * frame - top0 - 78;
  const document = box(
    8,
    top0,
    isPhone ? screenWidth - 16 : Math.min(screenWidth * 0.66, screenWidth - 300),
    isPhone ? area * 0.46 : area,
  );
  const peopleLeft = isPhone ? 8 : document.width + 14;
  const peopleTop = isPhone ? top0 + document.height + 6 : top0;
  const tileWidth = (screenWidth - peopleLeft - 14) / 2;
  const tileHeight = (top0 + area - peopleTop - 12) / 3;
  const meeting: SignLayout = {
    ...joined,
    first: {
      ...joined.first,
      frame: { ...joined.first.frame, left: isPhone ? -width * 1.1 : -width * 0.6 },
    },
    second: openLetter(
      box(margin, 80, inner, meetingHeight),
      frame,
      isPhone ? 20 : 30,
      Array.from({ length: TILES }, (_, i) => ({
        ...box(
          peopleLeft + (i % 2) * (tileWidth + 6),
          peopleTop + Math.floor(i / 2) * (tileHeight + 6),
          tileWidth,
          tileHeight,
        ),
        opacity: 1,
      })),
      isPhone ? 52 : 76,
    ),
  };

  return { word, joined, meeting, document };
};
