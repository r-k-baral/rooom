import { useId } from 'react';

import { cn } from '@/lib/utils';

const O =
  'M43 0A43 43 0 0 1 86 43V57A43 43 0 0 1 0 57V43A43 43 0 0 1 43 0ZM43 24A19 19 0 0 0 24 43V57A19 19 0 0 0 62 57V43A19 19 0 0 0 43 24Z';

// Each letter is cut from another part of the board
export const LETTERS = {
  R: {
    width: 80,
    path: 'M0 0H45Q77 0 77 32Q77 54 58 61L80 100H52L34 64H24V100H0ZM24 21V44H42Q53 44 53 32.5Q53 21 42 21Z',
    board: { x: -60, y: -120, turn: 0 },
  },
  M: {
    width: 104,
    path: 'M0 0H31L52 46L73 0H104V100H80V41L60 84H44L24 41V100H0Z',
    board: { x: -170, y: -40, turn: 90 },
  },
};

interface LetterProps {
  path: string;
  board: { x: number; y: number; turn: number };
}

export const WoodLetter = ({ path, board }: LetterProps) => {
  const id = useId();

  return (
    <>
      <clipPath id={id}>
        <path clipRule="evenodd" d={path} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <image
          href="/images/wood-cherry.jpg"
          x={board.x}
          y={board.y}
          width="310"
          height="310"
          transform={`rotate(${board.turn} 52 50)`}
          preserveAspectRatio="xMidYMid slice"
        />
        <path d={path} fill="none" stroke="#ffe3c2" strokeWidth="1" opacity=".7" />
      </g>
    </>
  );
};

/** The name of the app, cut from wood. Used as the logo. */
const RoomSign = ({ className, edge = 1 }: { className?: string; edge?: number }) => (
  <svg
    viewBox="0 0 374 104"
    role="img"
    aria-label="Room"
    className={cn('block overflow-visible', className)}
    style={{
      filter: `${'drop-shadow(1px 1px 0 #8f5c33) '.repeat(edge)}drop-shadow(${edge}px ${edge * 2}px ${edge}px #1c0309b0)`,
    }}
  >
    <WoodLetter {...LETTERS.R} />
    <g transform="translate(86)">
      <WoodLetter path={O} board={{ x: -30, y: -150, turn: 0 }} />
    </g>
    <g transform="translate(178)">
      <WoodLetter path={O} board={{ x: -120, y: -60, turn: 0 }} />
    </g>
    <g transform="translate(270)">
      <WoodLetter {...LETTERS.M} />
    </g>
  </svg>
);

export default RoomSign;
