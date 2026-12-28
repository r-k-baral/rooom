import { useId } from 'react';

export type PersonName = 'AK' | 'RS' | 'MO' | 'JL' | 'TN' | 'You';

interface Tones {
  skin: string;
  hair: string;
  top: string;
  legs: string;
  shoes: string;
}

const HAIR = {
  short: {
    front:
      'M39.500 17C38 8 43 3 50 3C57 3 62 8 60.500 17C60 13 58 11 55 10.500C50 11 45 10 43 11.500C41 12.500 40 14 39.500 17Z',
  },
  crop: {
    front:
      'M40 15C39 7 44 3.500 50 3.500C56 3.500 61 7 60 15C59 10 56 8.500 50 8.500C44 8.500 41 10 40 15Z',
  },
  long: {
    back: 'M38.500 18C37 7 43 2.500 50 2.500C57 2.500 63 7 61.500 18C61 25 62.500 31 61 38C57 41 43 41 39 38C37.500 31 39 25 38.500 18Z',
    front:
      'M39.500 21C38 8 43 3 50 3C57 3 62 8 60.500 21C60 14 57 10 53 8C49 12 42 13 39.500 21Z',
  },
  bun: {
    back: 'M45 3A5.500 5.500 0 1 1 55 3Z',
    front:
      'M39.500 18C38 8 43 3 50 3C57 3 62 8 60.500 18C59 11 55 8.500 50 8.500C45 8.500 41 11 39.500 18Z',
  },
  tail: {
    back: 'M57 7C67 8 67 20 64 33C63 36 60 35 60.500 32C62 23 61 16 56 13Z',
    front:
      'M39.500 19C38 8 43 3 50 3C57 3 62 8 60.500 19C59 12 57 10 52 9C46 10 41 12 39.500 19Z',
  },
};

const TROUSERS = [
  'M35.500 92H50.500L49 146L47.500 189H40L39 146Z',
  'M64.500 92H49.500L51 146L52.500 189H60L61 146Z',
];
const BARE = [
  'M39 120H49L47.500 148L46 189H41.500L40 148Z',
  'M61 120H51L52.500 148L54 189H58.500L60 148Z',
];

const TOPS = {
  jacket:
    'M45 34C42 38 31 38.500 30 46L35 74L33.500 106C40 109 60 109 66.500 106L65 74L70 46C69 38.500 58 38 55 34L50 40Z',
  shirt:
    'M45 34.500C42 38 31.500 38.500 30.500 46L35.500 74L35 99C41 101 59 101 65 99L64.500 74L69.500 46C68.500 38.500 58 38 55 34.500C53 38 47 38 45 34.500Z',
  dress:
    'M45 35C42 38.500 34 39 33 46L37.500 72L31 134C40 138 60 138 69 134L62.500 72L67 46C66 39 58 38.500 55 35C53 40 47 40 45 35Z',
  blouse:
    'M45 35C42 38.500 34 39 33 46L37.500 74L35.500 96C41 98 59 98 64.500 96L62.500 74L67 46C66 39 58 38.500 55 35C53 39 47 39 45 35Z',
};

interface Shape {
  hair: keyof typeof HAIR;
  top: keyof typeof TOPS;
  isNarrow?: boolean;
  skirt?: boolean;
}
const SHAPES: Record<PersonName, Shape> = {
  AK: { hair: 'long', top: 'dress', isNarrow: true },
  RS: { hair: 'short', top: 'jacket' },
  MO: { hair: 'bun', top: 'jacket' },
  JL: { hair: 'crop', top: 'shirt' },
  TN: { hair: 'tail', top: 'blouse', isNarrow: true, skirt: true },
  You: { hair: 'short', top: 'shirt' },
};

export const mix = (hex: string, to: number, amount: number) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - amount) + to * amount)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

const one = (c: string): Tones => ({
  skin: mix(c, 255, 0.42),
  hair: mix(c, 0, 0.5),
  top: c,
  legs: mix(c, 0, 0.3),
  shoes: mix(c, 0, 0.6),
});
// Everybody has one colour. Skin, hair and clothes are lighter and darker tones of it.
export const TONES: Record<PersonName, Tones> = {
  AK: one('#E3A32E'),
  RS: one('#3E9F98'),
  MO: one('#DD6750'),
  JL: one('#5D8FD6'),
  TN: one('#8DB365'),
  You: one('#D9C9AE'),
};

/** A person as in an architect's model, without a face. The story moves the marked parts. */
const LittlePerson = ({ name }: { name: PersonName }) => {
  const id = useId();
  const tones = TONES[name];
  const shape = SHAPES[name];
  const hair = HAIR[shape.hair] as { front: string; back?: string };
  const hasBareLegs = shape.top === 'dress' || shape.skirt;
  const fill = (tone: keyof Tones) => `url(#${id}${tone})`;
  const dx = shape.isNarrow ? 2.5 : 0;

  const arm = (side: 'left' | 'right') => (
    // Drawn for the right side of the picture. The left one is its mirror.
    <g transform={side === 'left' ? 'translate(100) scale(-1 1)' : undefined}>
      <g transform={`translate(${-dx})`}>
        <g data-arm={side}>
          <g data-forearm={side}>
            <path
              d="M70.500 98C73.500 98 75 102 74 107C73.500 110 71 110.500 70 108C69 105 69 101 70.500 98Z"
              fill={fill('skin')}
            />
            <path
              d="M68.500 70C71 68 75.500 69 76 73L74.500 100H69.500Z"
              fill={fill('top')}
            />
          </g>
          <path
            d="M63 41C67 38.500 70.500 42 71.500 47L76 72C75.500 76.500 69.500 76.500 68.500 73L63 52Z"
            fill={fill('top')}
          />
        </g>
      </g>
    </g>
  );

  return (
    <svg viewBox="0 0 100 200">
      <defs>
        {(Object.keys(tones) as (keyof Tones)[]).map((tone) => (
          <linearGradient
            key={tone}
            id={id + tone}
            gradientUnits="userSpaceOnUse"
            x1="32"
            y1="0"
            x2="70"
            y2="10"
          >
            <stop offset="0" stopColor={mix(tones[tone], 255, 0.16)} />
            <stop offset=".5" stopColor={tones[tone]} />
            <stop offset="1" stopColor={mix(tones[tone], 0, 0.26)} />
          </linearGradient>
        ))}
      </defs>
      <ellipse cx="52" cy="195" rx="24" ry="3.500" fill="#1C0309" opacity=".55" />
      {(['left', 'right'] as const).map((side, i) => (
        <g key={side} data-leg={side}>
          <path
            d={
              i
                ? 'M52 187H60C62 190 64 193 64 196H53Z'
                : 'M48 187H40C38 190 36 193 36 196H47Z'
            }
            fill={fill('shoes')}
          />
          <path
            d={(hasBareLegs ? BARE : TROUSERS)[i]}
            fill={fill(hasBareLegs ? 'skin' : 'legs')}
          />
        </g>
      ))}
      {arm('left')}
      {hair.back && <path d={hair.back} fill={fill('hair')} />}
      <path
        d="M45.500 24H54.500V36C54 41 46 41 45.500 36Z"
        fill={mix(tones.skin, 0, 0.16)}
      />
      {shape.skirt && (
        <path d="M36 92H64L68 132C60 136 40 136 32 132Z" fill={fill('legs')} />
      )}
      <path d={TOPS[shape.top]} fill={fill('top')} />
      {shape.top === 'jacket' && (
        <path d="M45 34L50 58L55 34L50 38Z" fill={mix(tones.top, 255, 0.62)} />
      )}
      <g data-head>
        <path
          d="M40.500 16C40.500 8 44 4.500 50 4.500C56 4.500 59.500 8 59.500 16C59.500 24 55 30 50 30C45 30 40.500 24 40.500 16Z"
          fill={fill('skin')}
        />
        <path d={hair.front} fill={fill('hair')} />
      </g>
      {arm('right')}
    </svg>
  );
};

export default LittlePerson;
