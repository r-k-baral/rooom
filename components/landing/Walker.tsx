import { useId } from 'react';
import { mix, PersonName, TONES } from './LittlePerson';

// Joints of the figure, in the units of its picture (100 x 200)
const HIP = [50, 98];
const KNEE = [50, 146];
const SHOULDER = [50.5, 46];
const ELBOW = [50.5, 74];
const LEG = 48;
const SHIN = 46;

export interface Pose {
  x: number; // hip on the stage
  ground: number;
  height: number;
  facing: number; // 1 = right, -1 = left
  walked: number;
  walk: number; // 0 = stands, 1 = walks
  push: number;
  jump: number;
  hop: number;
  turn: number; // 1 = nearly faces the visitor
  clip: number; // 1 = only visible inside the O
  opacity: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const turn = (angle: number, [x, y]: number[]) =>
  `rotate(${angle.toFixed(2)} ${x} ${y})`;

/** How far the hands are in front of the hip while pushing, for a height of 1. */
export const REACH = 0.375;

/** Finds the joints once, so that every frame only has to move them. */
export const createWalker = (element: HTMLElement, baseHeight: number) => {
  const joint = (name: string) => element.querySelector(`[data-joint=${name}]`)!;
  const sides = ['near', 'far'].map((side) => ({
    thigh: joint(`${side}-thigh`),
    knee: joint(`${side}-knee`),
    arm: joint(`${side}-arm`),
    elbow: joint(`${side}-elbow`),
  }));
  const bodies = element.querySelectorAll('[data-joint=body]');
  const all = joint('all');
  const shadow = element.querySelector('[data-shadow]')!;
  element.style.height = `${baseHeight}px`;
  element.style.width = `${baseHeight / 2}px`;
  let isHidden: boolean | undefined;

  return (pose: Pose) => {
    if (isHidden !== (pose.opacity === 0)) {
      isHidden = pose.opacity === 0;
      element.style.visibility = isHidden ? 'hidden' : 'inherit';
    }
    if (isHidden) return;
    const { walk, push, jump, height } = pose;
    const phase = (Math.PI * pose.walked) / (baseHeight * 0.36);
    const lean = 3 * walk + 21 * push + 10 * jump;
    let lowest = 0;

    sides.forEach((side, i) => {
      const p = phase + i * Math.PI;
      const swing = Math.sin(p);
      const lift = Math.max(0, Math.cos(p));
      // Minus is forward. While pushing the legs stay behind the body.
      const thigh =
        -swing * walk * (25 - 5 * push) + push * 14 + jump * (i ? -72 : -38);
      const knee = walk * (5 + 36 * lift) + push * 6 + jump * (i ? 84 : 78);
      lowest = Math.max(
        lowest,
        Math.cos(rad(thigh)) * LEG + Math.cos(rad(thigh + knee)) * SHIN,
      );
      const free = 1 - push;
      const arm =
        swing * walk * 22 * free - push * (74 + lean - i * 5) - jump * 60 * free;
      const elbow = -walk * 16 * free - push * (6 + i * 5) - jump * 30 * free;
      side.thigh.setAttribute('transform', turn(thigh, HIP));
      side.knee.setAttribute('transform', turn(knee, KNEE));
      side.arm.setAttribute('transform', turn(arm, SHOULDER));
      side.elbow.setAttribute('transform', turn(elbow, ELBOW));
    });
    bodies.forEach((body) => body.setAttribute('transform', turn(lean, HIP)));
    // The lower foot always stands on the ground
    all.setAttribute('transform', `translate(0 ${(LEG + SHIN - lowest).toFixed(2)})`);
    shadow.setAttribute('opacity', (0.5 * (1 - jump)).toFixed(2));

    const scale = height / baseHeight;
    const x = pose.x - baseHeight * 0.25;
    const y = pose.ground - pose.hop - height * 0.98;
    element.style.opacity = String(pose.opacity);
    element.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(pose.facing * scale * (1 - 0.45 * pose.turn)).toFixed(4)}, ${scale.toFixed(4)})`;
  };
};

const Walker = ({ name }: { name: PersonName }) => {
  const id = useId();
  const tones = TONES[name];
  const isWoman = name === 'AK';
  const fill = (tone: keyof typeof tones, isFar = false) =>
    `url(#${id}${tone}${isFar ? 'far' : ''})`;

  const leg = (side: 'near' | 'far') => {
    const isFar = side === 'far';
    const cloth = fill(isWoman ? 'skin' : 'legs', isFar);
    return (
      <g data-joint={`${side}-thigh`}>
        <g data-joint={`${side}-knee`}>
          <path
            d="M46 187H53.500C56 190 62 191.500 62.500 195.500H45.500Z"
            fill={fill('shoes', isFar)}
          />
          <path
            d={
              isWoman
                ? 'M45.500 144H54.500C55 160 53 175 52.500 189H47.500C47 175 44.500 160 45.500 144Z'
                : 'M44 144H56C56 160 54.500 175 54.500 190H46C46 175 43.500 160 44 144Z'
            }
            fill={cloth}
          />
        </g>
        <path
          d={
            isWoman
              ? 'M43.500 96H56.500L54.700 146A4.700 4.700 0 0 1 45.300 146Z'
              : 'M41.500 94H59L56.200 146A6.200 6.200 0 0 1 43.800 146Z'
          }
          fill={cloth}
        />
      </g>
    );
  };
  const arm = (side: 'near' | 'far') => {
    const isFar = side === 'far';
    return (
      <g data-joint={`${side}-arm`}>
        <g data-joint={`${side}-elbow`}>
          <path
            d="M48 97H53C54.500 101 54.500 106 52.500 108.500C50 109.500 48 107 47.500 103Z"
            fill={fill('skin', isFar)}
          />
          <path d="M46.700 73H54.300L53.400 100H47.600Z" fill={fill('top', isFar)} />
        </g>
        <path
          d="M45.500 46A5 5 0 0 1 55.500 46L54.500 74A4 4 0 0 1 46.500 74Z"
          fill={fill('top', isFar)}
        />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 100 200">
      <defs>
        {(Object.keys(tones) as (keyof typeof tones)[]).flatMap((tone) =>
          [false, true].map((isFar) => {
            const c = isFar ? mix(tones[tone], 0, 0.34) : tones[tone];
            return (
              <linearGradient
                key={tone + isFar}
                id={id + tone + (isFar ? 'far' : '')}
                gradientUnits="userSpaceOnUse"
                x1="38"
                y1="0"
                x2="64"
                y2="4"
              >
                <stop offset="0" stopColor={mix(c, 255, 0.14)} />
                <stop offset=".5" stopColor={c} />
                <stop offset="1" stopColor={mix(c, 0, 0.22)} />
              </linearGradient>
            );
          }),
        )}
      </defs>
      <ellipse data-shadow cx="50" cy="196" rx="27" ry="3" fill="#1C0309" />
      <g data-joint="all">
        <g data-joint="body">{arm('far')}</g>
        {leg('far')}
        {leg('near')}
        <g data-joint="body">
          <path d="M46 25H55.500V39H45.500Z" fill={mix(tones.skin, 0, 0.18)} />
          <path
            d={
              isWoman
                ? 'M45.500 35C42 39 41 45 41.500 53L42.500 74C41 90 36 116 33.500 131C43 136 60 136 68 131C65 112 60 92 59 76L60 54C60 44 58 38 54.500 35Z'
                : 'M45 34.500C41 38 39.500 44 40 53L41.500 78L39 106C45 109.500 58 109.500 62 106L60 78L61 54C61 44 58.500 37.500 55 34.500Z'
            }
            fill={fill('top')}
          />
          <path
            d="M41 17C41 8 46 4.500 51.500 4.500C57.500 4.500 61 9 61 15.500C61 21 60 29 54.500 30.500C47 31 41 25.500 41 17Z"
            fill={fill('skin')}
          />
          <path
            d={
              isWoman
                ? 'M60.500 12C61.500 6 57 2.500 51 2.500C43 2.500 38 8 38.500 18C39 26 37 32 38 39C41 42 46 41 48 37C47.500 29 50 19 53.500 12.500C56 12 58 12 60.500 12Z'
                : 'M40.500 21C38 8 44 3 52 3C58.500 3 62 7 61 12C57 10.500 53 11.500 50.500 13.500C50 18 47.500 22 43.500 25C42 24 41 23 40.500 21Z'
            }
            fill={fill('hair')}
          />
          {arm('near')}
        </g>
      </g>
    </svg>
  );
};

export default Walker;
