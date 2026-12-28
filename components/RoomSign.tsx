import { CSSProperties, useId } from 'react';

import { cn } from '@/lib/utils';

const O =
  'M43 0A43 43 0 0 1 86 43V57A43 43 0 0 1 0 57V43A43 43 0 0 1 43 0ZM43 24A19 19 0 0 0 24 43V57A19 19 0 0 0 62 57V43A19 19 0 0 0 43 24Z';

// Each letter is cut from another part of the board. Only wood has a direction.
export const LETTERS = {
  R: {
    width: 80,
    path: 'M0 0H45Q77 0 77 32Q77 54 58 61L80 100H52L34 64H24V100H0ZM24 21V44H42Q53 44 53 32.5Q53 21 42 21Z',
    board: { at: '26% 57%' },
  },
  M: {
    width: 104,
    path: 'M0 0H31L52 46L73 0H104V100H80V41L60 84H44L24 41V100H0Z',
    board: { at: '83% 19%', turn: 'rotate(90deg) scale(1.06)' },
  },
};

interface LetterProps {
  width: number;
  path: string;
  board: { at: string; turn?: string };
}

/** Fills its parent. The theme decides what the letter is made of. */
export const LetterFace = ({ width, path, board }: LetterProps) => {
  const id = useId();

  return (
    <>
      <svg className="absolute size-0" aria-hidden>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path clipRule="evenodd" d={path} transform={`scale(${1 / width} .01)`} />
        </clipPath>
      </svg>
      <span className="letter-face" style={{ clipPath: `url(#${id})` }}>
        <i
          style={
            {
              '--board-position': board.at,
              '--board-turn': board.turn ?? 'none',
            } as CSSProperties
          }
        />
        <svg viewBox={`0 0 ${width} 100`} preserveAspectRatio="none" aria-hidden>
          <path d={path} />
        </svg>
      </span>
    </>
  );
};

const SIGN_WIDTH = 374;
const SIGN = [
  { ...LETTERS.R, left: 0 },
  { width: 86, path: O, board: { at: '13% 71%' }, left: 86 },
  { width: 86, path: O, board: { at: '54% 29%' }, left: 178 },
  { ...LETTERS.M, left: 270 },
];

interface RoomSignProps {
  className?: string;
  // The large sign has a thick edge and moves a little
  isLarge?: boolean;
}

/** The name of the app as a sign. Used as the logo. */
const RoomSign = ({ className, isLarge = false }: RoomSignProps) => (
  <span
    role="img"
    aria-label="Room"
    className={cn(
      'relative block aspect-[374/104]',
      isLarge ? 'sign' : 'sign-small',
      className,
    )}
  >
    {SIGN.map(({ left, ...letter }, i) => (
      <span
        key={left}
        className="absolute top-0 h-[96.15%]"
        style={
          {
            '--letter': i,
            left: `${(left / SIGN_WIDTH) * 100}%`,
            width: `${(letter.width / SIGN_WIDTH) * 100}%`,
          } as CSSProperties
        }
      >
        <LetterFace {...letter} />
      </span>
    ))}
  </span>
);

export default RoomSign;
