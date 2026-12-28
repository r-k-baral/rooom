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

import { LETTERS, WoodLetter } from '@/components/RoomSign';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getSignLayouts, SignLayout } from './signLayout';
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
    <svg viewBox={`0 0 ${LETTERS[name].width} 100`}>
      <WoodLetter {...LETTERS[name]} />
    </svg>
  </div>
);

const SignStory = () => {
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

    const build = () => {
      context?.revert();
      const isStill = still.matches;
      context = gsap.context(() => {
        const layouts = getSignLayouts(
          screen.clientWidth,
          screen.clientHeight,
          captions.offsetHeight,
        );
        const timeline = gsap.timeline({
          paused: isStill,
          defaults: { duration: 1, ease: 'power2.inOut' },
          scrollTrigger: isStill
            ? undefined
            : {
                trigger: story,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.6,
              },
        });

        // Without a time the parts are placed at once
        const place = (layout: SignLayout, at?: number) => {
          const move = (target: gsap.TweenTarget, values: gsap.TweenVars) =>
            at === undefined
              ? gsap.set(target, values)
              : timeline.to(target, values, at);

          move('[data-part=R]', { ...layout.R });
          move('[data-part=M]', { ...layout.M });
          (['first', 'second'] as const).forEach((name) => {
            const letter = layout[name];
            const part = `[data-part=${name}]`;
            move(part, { ...letter.frame, '--size': `${letter.size}px` });
            move(`${part} [data-window]`, { ...letter.window });
            find(`${part} [data-tile]`).forEach((tile, i) => {
              const { opacity, ...position } = letter.tiles[i];
              move(tile, position);
              // People appear once there is space for them
              if (at === undefined) gsap.set(tile, { opacity });
              else timeline.to(tile, { opacity, duration: 0.3 }, at + 0.62);
            });
          });
        };

        gsap.set('[data-late]', { opacity: 0 });
        gsap.set('[data-speaker]', { '--speaking': 0 });
        gsap.set('[data-part=document]', { ...layouts.document });
        gsap.set('[data-part=stage]', { visibility: 'visible' });
        place(layouts.word);
        if (isStill) return;

        place(layouts.joined, 0.15);
        timeline
          .to('[data-caption=first]', { autoAlpha: 0, duration: 0.2 }, 0.35)
          .to('[data-caption=second]', { autoAlpha: 1, duration: 0.2 }, 0.7);
        place(layouts.meeting, 1.6);
        timeline
          .to('[data-caption=second]', { autoAlpha: 0, duration: 0.2 }, 1.7)
          .to('[data-part=document]', { opacity: 1, duration: 0.3 }, 2.3)
          .to(
            '[data-part=second] [data-late]:not([data-part=document])',
            { opacity: 1, duration: 0.25 },
            2.4,
          )
          .to('[data-speaker]', { '--speaking': 1, duration: 0.2 }, 2.5)
          .to({}, { duration: 0.6 }, 2.65);

        gsap.to('[data-sound] b', {
          scaleY: () => gsap.utils.random(0.2, 1),
          duration: 0.18,
          stagger: 0.05,
          repeat: -1,
          yoyo: true,
          repeatRefresh: true,
        });
      }, story);
    };

    build();

    let entrance: gsap.core.Tween | undefined;
    if (!still.matches && window.scrollY === 0) {
      entrance = gsap.from(find('[data-part=stage] > *'), {
        y: -26,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.12,
        clearProps: 'transform,opacity',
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
      build();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(() => {
      if (isActive) build();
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
        <header className="relative z-10 flex min-h-[84px] items-center gap-6 px-[max(4vw,20px)] text-[17px] sm:gap-8">
          <span className="mr-auto text-2xl font-semibold">Room</span>
          <a href="#included" className="py-2.5 hover:underline max-sm:hidden">
            What&apos;s included
          </a>
          <Link href="/sign-in" className="py-2.5 hover:underline">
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
                  <span className={styles.initials}>{initials}</span>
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
                    <span className={styles.initials}>{initials}</span>
                    {name && (
                      <span data-late className={styles.name}>
                        {name}
                      </span>
                    )}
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
                Open a room now or schedule one for later. Everyone joins from
                the same link.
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
