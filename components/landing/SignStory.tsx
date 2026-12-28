'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Disc,
  LayoutGrid,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Smile,
  Users,
  Video,
} from 'lucide-react';

import { LETTERS, LetterFace } from '@/components/RoomSign';
import InstallButton from '@/components/InstallButton';
import ThemePicker from '@/components/ThemePicker';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getSignLayouts, SignLayout } from './signLayout';
import LittlePerson, { PersonName } from './LittlePerson';
import Walker, { createWalker, Pose, REACH } from './Walker';
import styles from './SignStory.module.css';

const AGENDA = [
  ['Hiring plan', 'Ravi'],
  ['Office move', 'Marta'],
  ['Dates for spring', 'Anna'],
  ['Questions', 'All'],
];

const PEOPLE = [
  ['RS', 'Ravi S.'],
  ['MO', 'Marta O.'],
  ['AK', 'Anna K.'],
  ['JL', 'Jon L.'],
  ['TN', 'Thu N.'],
  ['You', ''],
];
const SPEAKER = 'MO';

const CONTROLS = [
  { icon: Mic },
  { icon: Video },
  { icon: MonitorUp },
  { icon: Disc, isExtra: true },
  { icon: Smile, isExtra: true },
  { icon: LayoutGrid },
  { icon: Users },
  { icon: PhoneOff },
];

const Letter = ({ name }: { name: 'R' | 'M' }) => (
  <div data-part={name} className={cn(styles.piece, styles.letter)}>
    <LetterFace {...LETTERS[name]} />
  </div>
);

const SignStory = () => {
  const face = (initials: string) => (
    <span data-person className={styles.person}>
      <LittlePerson name={initials as PersonName} />
    </span>
  );
  const storyRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const story = storyRef.current;
    if (!story) return;
    gsap.registerPlugin(ScrollTrigger);

    const find = <T extends HTMLElement>(selector: string) =>
      gsap.utils.toArray<T>(story.querySelectorAll(selector));
    const [screen] = find('[data-part=screen]');
    const [captions] = find('[data-part=captions]');
    // The same rule as in the CSS file
    const still = window.matchMedia(
      '(prefers-reduced-motion: reduce), (max-height: 499px)',
    );
    let context: gsap.Context | undefined;
    let timeline: gsap.core.Timeline | undefined;
    ScrollTrigger.config({ ignoreMobileResize: true });

    const build = () => {
      context?.revert();
      timeline = undefined;
      const isStill = still.matches;
      context = gsap.context(() => {
        const layouts = getSignLayouts(
          screen.clientWidth,
          screen.clientHeight,
          captions.offsetHeight,
        );
        const { word, squeezed, pushed, joined, meeting, h, top, secondLine, isPhone } =
          layouts;
        const names = ['first', 'second'] as const;
        const parts = names.map((name) => {
          const [frame] = find(`[data-part=${name}]`);
          return {
            frame,
            window: frame.querySelector<HTMLElement>('[data-window]')!,
            tiles: gsap.utils.toArray<HTMLElement>(
              frame.querySelectorAll('[data-tile]'),
            ),
          };
        });
        const [R] = find('[data-part=R]');
        const [M] = find('[data-part=M]');

        // The drawing has its largest size. Making it smaller costs nothing.
        const largest = Math.max(
          meeting.second.tiles[0].height * 1.5,
          joined.first.tiles[0].height * 0.76,
        );
        const personIn = (tile: { height: number }, isClose: boolean) => ({
          y: tile.height * (isClose ? 0.13 : 0.17),
          scale: (tile.height * (isClose ? 1.5 : 0.76)) / largest,
        });

        // Where each part is going, so that only real changes are animated
        const planned = new Map<Element, object>();

        const setLetter = (i: number, layout: SignLayout) => {
          const { frame, window, tiles } = layout[names[i]];
          gsap.set(parts[i].frame, { ...frame });
          gsap.set(parts[i].window, { ...window });
          planned.set(parts[i].frame, { ...frame });
          planned.set(parts[i].window, { ...window });
          parts[i].tiles.forEach((tile, k) => {
            // Whoever joins later already waits at their last place
            const isLater = i === 1 && k > 1 && !isStill;
            const { opacity, ...position } = isLater
              ? { ...meeting.second.tiles[k], opacity: 0 }
              : tiles[k];
            const person = personIn(position, isLater);
            gsap.set(tile, { ...position, autoAlpha: opacity });
            gsap.set(tile.firstElementChild, person);
            planned.set(tile, position);
            planned.set(tile.firstElementChild!, person);
          });
        };

        gsap.set('[data-person]', {
          height: largest,
          width: largest / 2,
          xPercent: -50,
          transformOrigin: '50% 0',
        });
        gsap.set('[data-late]', { autoAlpha: 0 });
        gsap.set('[data-name]', {
          display: meeting.second.tiles[0].height < 84 ? 'none' : 'block',
        });
        gsap.set('[data-speaker]', { '--speaking': 0 });
        gsap.set('[data-part=document]', { ...layouts.document });
        gsap.set('[data-part=stage]', { visibility: 'visible' });
        gsap.set(R, { ...word.R });
        gsap.set(M, { ...word.M });
        names.forEach((_, i) => setLetter(i, word));
        const lanes = find('[data-lane]');
        if (isStill) {
          gsap.set(lanes, { visibility: 'hidden' });
          gsap.set(
            parts.map(({ tiles }) => tiles[0]),
            { autoAlpha: 1 },
          );
          return;
        }

        const tl = gsap.timeline({
          defaults: { duration: 1, ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: story,
            start: 'top top',
            end: 'bottom bottom',
            scrub: isPhone ? 0.7 : 1,
          },
        });
        timeline = tl;

        const moveLetter = (
          i: number,
          layout: SignLayout,
          at: number,
          duration: number,
          ease: string,
        ) => {
          const { frame, window, tiles } = layout[names[i]];
          const options = { duration, ease };
          const move = (target: Element, values: object) => {
            const before = planned.get(target) as Record<string, number>;
            const changes = Object.entries(values).filter(
              ([key, value]) => Math.abs(before[key] - value) > 0.01,
            );
            if (changes.length === 0) return;
            planned.set(target, { ...before, ...values });
            tl.to(target, { ...Object.fromEntries(changes), ...options }, at);
          };
          move(parts[i].frame, frame);
          move(parts[i].window, window);
          parts[i].tiles.forEach((tile, k) => {
            const { opacity: _, ...position } = tiles[k];
            if (i === 1 && k > 1) return;
            move(tile, position);
            move(tile.firstElementChild!, personIn(tiles[k], layout === meeting));
          });
        };
        const slide = (
          letter: HTMLElement,
          from: { left: number },
          to: { left: number },
          at: number,
          duration: number,
          ease: string,
        ) => tl.to(letter, { x: to.left - from.left, duration, ease }, at);

        // The moments of the story. On phones the way is shorter.
        const T = isPhone
          ? {
              touch: [0.95, 1.2],
              pushed: 2.05,
              joined: 2.07,
              joining: 0.65,
              meeting: 3.35,
            }
          : {
              touch: [1.05, 1.8],
              pushed: 2.95,
              joined: 3.62,
              joining: 0.7,
              meeting: 4.4,
            };
        const SQUEEZE = isPhone ? 0.4 : 0.45;
        const land = T.pushed + 0.65;

        const people = names.map((name, i) => {
          // On phones the word has two lines, so they come from the other side
          const facing = (i === 0) === isPhone ? 1 : -1;
          // The second person walks a little nearer to the visitor, in front of the first
          const near = i === 1 && !isPhone;
          const tall = h * (isPhone ? 0.58 : 0.5) * (near ? 1.06 : 1);
          const ground = (i ? secondLine : top) + h * (near ? 1.03 : 1);
          const touch = (layout: SignLayout) => {
            const { left, width } = layout[name].frame;
            return (facing > 0 ? left : left + width) - facing * tall * REACH;
          };
          const slot = (isPhone ? joined : pushed)[name];
          const [tile] = slot.tiles;
          const start = facing > 0 ? -tall * 0.4 : screen.clientWidth + tall * 0.4;
          const pose: Pose = {
            x: start,
            ground,
            height: tall,
            facing,
            walked: 0,
            walk: 1,
            push: 0,
            jump: 0,
            hop: 0,
            turn: 0,
            clip: 0,
            opacity: 1,
          };
          const drawWalker = createWalker(
            lanes[i].firstElementChild as HTMLElement,
            tall,
          );
          const { frame, window } = parts[i];
          const px = (value: string) => parseFloat(value) || 0;
          const draw = () => {
            pose.walked = Math.abs(pose.x - start);
            drawWalker(pose);
            if (pose.opacity === 0) return;
            // The edge of the O hides the person while they step inside
            if (pose.clip === 0) lanes[i].style.clipPath = 'none';
            else {
              const out = (1 - pose.clip) * h * 0.4;
              const left = px(frame.style.left) + px(window.style.left) - out;
              const y = px(frame.style.top) + px(window.style.top) - out;
              const right =
                px(frame.style.left) +
                px(frame.style.width) -
                px(window.style.right) +
                out;
              const bottom =
                px(frame.style.top) +
                px(frame.style.height) -
                px(window.style.bottom) +
                out;
              lanes[i].style.clipPath =
                `inset(${y}px ${screen.clientWidth - right}px ${screen.clientHeight - bottom}px ${left}px round ${px(window.style.borderRadius) + out}px)`;
            }
          };
          return {
            pose,
            touch,
            draw,
            goal: slot.frame.left + slot.window.left + tile.width / 2,
            floor:
              slot.frame.top + slot.window.top + tile.height * (0.17 + 0.76 * 0.98),
            inside: tile.height * 0.76,
          };
        });

        people.forEach(({ pose, touch, goal, floor, inside }, i) => {
          const at = T.touch[i];
          const squeezedAt = at + SQUEEZE;
          const pushing = T.pushed - squeezedAt;
          const { frame, tiles } = parts[i];
          const front = tiles[0].querySelector('svg');
          const letter = i ? M : R;
          const key = i ? 'M' : 'R';

          tl.to(pose, { x: touch(word), duration: at, ease: 'none' }, 0)
            .to(pose, { push: 1, duration: 0.3, ease: 'sine.inOut' }, at - 0.3)
            .to(pose, { x: touch(squeezed), duration: SQUEEZE, ease: 'sine.in' }, at)
            .to(
              pose,
              { x: touch(pushed), duration: pushing, ease: 'power2.out' },
              squeezedAt,
            )
            .to(pose, { push: 0, duration: 0.22, ease: 'sine.inOut' }, T.pushed - 0.08)
            // Over the edge and into the O
            .to(
              pose,
              {
                x: goal,
                ground: floor,
                height: inside,
                duration: 0.55,
                ease: 'sine.inOut',
              },
              T.pushed + 0.08,
            )
            .to(
              pose,
              { jump: 1, hop: h * 0.13, duration: 0.27, ease: 'sine.out' },
              T.pushed + 0.08,
            )
            .to(
              pose,
              { jump: 0, walk: 0, hop: 0, duration: 0.28, ease: 'sine.in' },
              T.pushed + 0.35,
            )
            .to(pose, { clip: 1, duration: 0.26, ease: 'power1.out' }, T.pushed + 0.27)
            // The light in the room goes on, then they turn to the visitor
            .to(
              tiles[0],
              { autoAlpha: 1, duration: 0.4, ease: 'none' },
              T.pushed + 0.15,
            )
            .to(pose, { turn: 1, duration: 0.12, ease: 'sine.in' }, land - 0.05)
            .to(pose, { opacity: 0, duration: 0.04, ease: 'none' }, land + 0.05)
            .fromTo(
              front,
              { opacity: 0 },
              { opacity: 1, duration: 0.04, ease: 'none' },
              land + 0.03,
            )
            .fromTo(
              front,
              { scaleX: 0.55, transformOrigin: '50% 50%' },
              { scaleX: 1, duration: 0.14, ease: 'sine.out' },
              land + 0.05,
            )
            // The sign leans a little under the pressure
            .to(
              frame,
              {
                skewX: pose.facing < 0 ? 5 : -5,
                transformOrigin: '50% 100%',
                duration: 0.38,
                ease: 'sine.in',
              },
              at,
            )
            .to(
              frame,
              { skewX: 0, duration: 0.5, ease: 'power2.out' },
              squeezedAt + 0.05,
            );

          moveLetter(i, squeezed, at, SQUEEZE, 'sine.in');
          slide(letter, word[key], squeezed[key], at, SQUEEZE, 'sine.in');
          moveLetter(i, pushed, squeezedAt, pushing, 'power2.out');
          slide(letter, word[key], joined[key], squeezedAt, pushing, 'power1.out');
          moveLetter(i, joined, T.joined, T.joining, 'power2.inOut');
          tl.to(
            tiles[1],
            { autoAlpha: 1, duration: 0.3, ease: 'none' },
            T.joined + T.joining * 0.45,
          );
          moveLetter(i, meeting, T.meeting, 1, 'power2.inOut');
        });

        const m = T.meeting;
        tl.to(
          '[data-caption=first]',
          { autoAlpha: 0, duration: 0.25 },
          T.touch[0] - 0.2,
        )
          .to(
            '[data-caption=second]',
            { autoAlpha: 1, duration: 0.25 },
            T.touch[0] + 0.25,
          )
          .to('[data-caption=second]', { autoAlpha: 0, duration: 0.2 }, m + 0.05)
          .to(parts[0].frame, { autoAlpha: 0, duration: 0.35, ease: 'none' }, m + 0.1)
          .to(
            parts[1].tiles.slice(2),
            { autoAlpha: 1, duration: 0.25, stagger: 0.05, ease: 'none' },
            m + 0.62,
          )
          .fromTo(
            '[data-part=document]',
            { autoAlpha: 0, y: 14 },
            { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
            m + 0.74,
          )
          .to(
            '[data-part=second] [data-late]:not([data-part=document])',
            { autoAlpha: 1, duration: 0.25 },
            m + 0.9,
          )
          .to('[data-speaker]', { '--speaking': 1, duration: 0.2 }, m + 1)
          .to({}, { duration: 0.35 }, m + 1.15);

        const sound = gsap.to('[data-sound] b', {
          scaleY: () => gsap.utils.random(0.2, 1),
          duration: 0.18,
          stagger: 0.05,
          repeat: -1,
          yoyo: true,
          repeatRefresh: true,
          paused: true,
        });
        let isOnScreen = true;
        const update = () => {
          people.forEach(({ draw }) => draw());
          const isSpeaking = isOnScreen && tl.time() > m + 0.9;
          if (sound.paused() === isSpeaking) sound.paused(!isSpeaking);
        };
        ScrollTrigger.create({
          trigger: story,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: ({ isActive: isVisible }) => {
            isOnScreen = isVisible;
            update();
          },
        });
        tl.eventCallback('onUpdate', update);
        update();
      }, story);
    };

    // After a turn of the phone the story continues where it was
    const rebuild = () => {
      build();
      ScrollTrigger.refresh();
      const trigger = timeline?.scrollTrigger;
      if (trigger) {
        timeline!.progress(trigger.progress);
        trigger.getTween()?.progress(1);
      }
    };

    build();

    let entrance: gsap.core.Tween | undefined;
    if (!still.matches && window.scrollY === 0) {
      entrance = gsap.from(find('[data-part=stage] > [data-part]'), {
        y: -26,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'opacity',
      });
    }

    // Phones change the height while scrolling. A small change needs no new layout.
    let isActive = true;
    let { clientWidth, clientHeight: height } = screen;
    const onResize = () => {
      const isTaller = Math.abs(screen.clientHeight - height) > 120;
      if (screen.clientWidth === clientWidth && !isTaller) return;
      clientWidth = screen.clientWidth;
      height = screen.clientHeight;
      rebuild();
    };
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(() => {
      if (isActive) rebuild();
    });

    return () => {
      isActive = false;
      window.removeEventListener('resize', onResize);
      entrance?.revert();
      context?.revert();
    };
  }, []);

  return (
    <section ref={storyRef} className={styles.story}>
      <div data-part="screen" className={cn('wall', styles.screen)}>
        <header className="relative z-10 flex min-h-[84px] items-center gap-2 px-[max(4vw,20px)] text-[17px] sm:gap-5 lg:gap-7">
          <span className="mr-auto text-2xl font-semibold">Room</span>
          <a href="#included" className="py-2.5 hover:underline max-lg:hidden">
            What&apos;s included
          </a>
          <InstallButton />
          <ThemePicker />
          {/* On phones the same link is under the title */}
          <Link href="/sign-in" className="py-2.5 hover:underline max-sm:hidden">
            Log in
          </Link>
          <Button asChild variant="light" size="sm">
            <Link href="/sign-up">Sign up</Link>
          </Button>
        </header>

        <div data-part="stage" className={styles.stage} aria-hidden>
          <Letter name="R" />
          <div data-part="first" className={cn(styles.piece, styles.o)}>
            <div data-window className={styles.window}>
              {['AK', 'JL'].map((initials) => (
                <div key={initials} data-tile className={styles.tile}>
                  {face(initials)}
                </div>
              ))}
            </div>
          </div>
          <Letter name="M" />
          <div data-part="second" className={cn(styles.piece, styles.o)}>
            <div data-window className={styles.window}>
              {PEOPLE.map(([initials, name]) => {
                const isSpeaker = initials === SPEAKER;

                return (
                  <div
                    key={initials}
                    data-tile
                    data-speaker={isSpeaker || undefined}
                    className={cn(styles.tile, isSpeaker && styles.speaker)}
                  >
                    {face(initials)}
                    <span data-late data-name className={cn(styles.name, styles.label)}>
                      {name || 'You'}
                    </span>
                    {name && !isSpeaker && (
                      <MicOff data-late className={styles.muted} strokeWidth={1.8} />
                    )}
                    {isSpeaker && (
                      <span data-late data-sound className={styles.sound}>
                        <b />
                        <b />
                        <b />
                      </span>
                    )}
                  </div>
                );
              })}
              <div data-late data-part="document" className={styles.document}>
                <p className="display">Quarterly review</p>
                <ol>
                  {AGENDA.map(([topic, person]) => (
                    <li key={topic}>
                      <span>{topic}</span>
                      <span>{person}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div data-late className={cn(styles.bar, styles.top)}>
                <span>Quarterly review (example)</span>
                <span>Marta is presenting</span>
              </div>
              <div data-late className={cn(styles.bar, styles.controls)}>
                {CONTROLS.map(({ icon: Icon, isExtra }, i) => (
                  <span key={i} className={cn(isExtra && styles.extra)}>
                    <Icon className="size-[22px]" strokeWidth={1.8} />
                  </span>
                ))}
              </div>
            </div>
          </div>
          {(['AK', 'RS'] as const).map((name) => (
            <div key={name} data-lane className={styles.lane}>
              <div data-walker className={styles.walker}>
                <Walker name={name} />
              </div>
            </div>
          ))}
        </div>

        <div data-part="captions" className={styles.captions}>
          <div
            data-caption="first"
            className="flex flex-col gap-x-16 gap-y-4 sm:landscape:flex-row sm:landscape:items-end sm:landscape:justify-between lg:flex-row lg:items-end lg:justify-between"
          >
            <h1 className="display max-w-[11em] text-[clamp(33px,4.3vw,68px)] md:max-lg:portrait:text-[56px]">
              Video meetings, held in your browser.
            </h1>
            <div className="max-w-[23em] shrink-0 text-lg">
              <p className="mb-4">
                Open a room now or schedule one for later. Everyone joins from the same
                link.
              </p>
              <div className="flex items-center gap-6">
                <Button asChild variant="light">
                  <Link href="/sign-up">Start a meeting</Link>
                </Button>
                <Link
                  href="/sign-in"
                  className="py-2 text-base font-semibold underline underline-offset-4"
                >
                  Log in
                </Link>
              </div>
            </div>
          </div>
          <p
            data-caption="second"
            className={cn('display text-[clamp(33px,4.3vw,68px)]', styles.second)}
          >
            It opens up as people join.
          </p>
        </div>
      </div>
    </section>
  );
};

export default SignStory;
