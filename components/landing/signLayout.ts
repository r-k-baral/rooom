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
});

// People side by side. The others wait where they will appear.
const row = (count: number, width: number, height: number, isPhone: boolean) => {
  const gap = count > 1 ? 4 : 0;
  const each = (width - gap * (count - 1)) / count;
  const columns = isPhone ? 2 : 3;
  const rows = TILES / columns;

  return Array.from(
    { length: TILES },
    (_, i): Tile =>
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
  // Upright tablets have the same shape as phones
  const isPhone = height >= 500 && (width < 760 || (width < 900 && height > width));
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
    first: openLetter(box(oLeft, top, oWidth, h), thickness, round, one),
    second: openLetter(box(secondLeft, secondLine, oWidth, h), thickness, round, one),
    M: box(secondLeft + oWidth + gap, secondLine, h * 1.04, h),
  };

  // On phones the first text is gone by now, so the O's can use its space
  const wide = isPhone ? inner : (inner - gap) / 2;
  const free = height - NAV - Math.max(height * 0.05, 22) - 104;
  const tall = isPhone ? Math.min(inner * 0.6, free / 2 - gap, h * 1.3) : h;
  const rim = isPhone ? tall * 0.18 : thickness;
  const joinedTop = isPhone ? NAV + (free - 2 * tall - gap) / 2 : top;
  const joinedSecond = isPhone ? joinedTop + tall + gap : top;
  const wideHole = wide - 2 * rim;
  const two = row(2, wideHole, tall - 2 * rim, isPhone);
  const joined: SignLayout = {
    R: box(-h * 1.2, top, h * 0.8, h),
    first: openLetter(
      box(margin, joinedTop, wide, tall),
      rim,
      Math.min(round, tall / 2),
      two,
    ),
    second: openLetter(
      box(isPhone ? margin : margin + wide + gap, joinedSecond, wide, tall),
      rim,
      Math.min(round, tall / 2),
      two,
    ),
    M: box(width + h * 0.3, secondLine, h * 1.04, h),
  };

  // The people push. First the O gives way, then it gets longer.
  const hide = (tiles: Tile[]) => tiles.map((tile) => ({ ...tile, opacity: 0 }));
  const thin = h * 0.68;
  const firstRight = oLeft + oWidth;
  const between = h * 0.41;
  const middle = width / 2;
  const o = (left: number, y: number, w: number, radius: number, isLong = false) =>
    openLetter(
      box(left, y, w, h),
      isLong ? thickness : (thickness * w) / oWidth,
      radius,
      hide(
        row(
          isLong ? 2 : 1,
          w - 2 * (isLong ? thickness : (thickness * w) / oWidth),
          hole,
          isPhone,
        ),
      ),
    );
  const squeezed: SignLayout = {
    R: { ...word.R, left: isPhone ? margin - h * 0.12 : margin - h * 0.13 },
    M: { ...word.M, left: word.M.left + (isPhone ? h * 0.12 : h * 0.13) },
    first: isPhone
      ? o(firstRight - thin, top, thin, thin / 2)
      : o(oLeft - h * 0.13, top, thin, thin / 2),
    second: isPhone
      ? o(margin, secondLine, thin, thin / 2)
      : o(secondLeft + oWidth - thin + h * 0.13, secondLine, thin, thin / 2),
  };
  const long = width - margin - middle - between;
  const pushed: SignLayout = {
    R: joined.R,
    M: joined.M,
    first: isPhone
      ? o(width - margin - h * 0.56, top, h * 0.56, h * 0.28)
      : o(margin, top, long, round, true),
    second: isPhone
      ? o(margin * 0.4, secondLine, h * 0.56, h * 0.28)
      : o(middle + between, secondLine, long, round, true),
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
    ),
  };

  word.first.tiles = hide(word.first.tiles);
  word.second.tiles = hide(word.second.tiles);

  return {
    word,
    squeezed,
    pushed,
    joined,
    meeting,
    document,
    h,
    top,
    secondLine,
    isPhone,
  };
};
