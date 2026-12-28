import Link from 'next/link';

import RoomSign from '@/components/RoomSign';
import SchedulePreview from '@/components/landing/SchedulePreview';
import SignStory from '@/components/landing/SignStory';
import { Button } from '@/components/ui/button';

const FEATURES = [
  ['Screen sharing', 'Present a window or your whole screen.'],
  ['Recording', 'Record a meeting and find it later in your list.'],
  ['Camera and mic check', 'See and hear your setup before you join.'],
  ['Layouts', 'Use a grid, or keep the speaker large.'],
  ['Participant list', 'See who is in the room.'],
  ['Reactions', 'Respond without interrupting.'],
];

const SECTION = 'px-[max(4vw,20px)] py-[clamp(72px,14vh,150px)]';
const TITLE = 'display text-[clamp(38px,4.6vw,72px)]';

export default function WelcomePage() {
  return (
    <main>
      <SignStory />

      <section
        className={`${SECTION} grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[6vw]`}
      >
        <div>
          <h2 className={TITLE}>Set the time once.</h2>
          <p className="mt-5 max-w-[27em] text-lg">
            Choose a day and an hour, then send the link. The meeting is listed
            under Upcoming, and guests who arrive early are let through when it
            starts.
          </p>
        </div>
        <SchedulePreview />
      </section>

      <section
        className={`${SECTION} grid items-center gap-10 bg-soft lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-[5vw]`}
      >
        <div className="plate flex min-h-[clamp(230px,30vw,440px)] flex-col justify-between gap-10 p-[clamp(22px,3vw,48px)]">
          <p className="text-lg font-semibold">Personal room</p>
          <h2 className="display engraved text-[clamp(44px,7.4vw,122px)] leading-[.95]">
            Your name here
          </h2>
        </div>
        <p className="max-w-[24em] text-[clamp(20px,1.9vw,28px)] leading-snug">
          Every account has a personal room. Its link never changes, so clients
          and colleagues can keep it.
        </p>
      </section>

      <section id="included" className={SECTION}>
        <h2 className={TITLE}>What&apos;s included</h2>
        <dl className="mt-[7vh] grid gap-x-[6vw] lg:grid-cols-2">
          {FEATURES.map(([name, text]) => (
            <div
              key={name}
              className="grid gap-x-5 gap-y-1 border-t border-line py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
            >
              <dt className="text-lg font-semibold">{name}</dt>
              <dd className="text-lg text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wall px-[max(4vw,20px)] pt-[18vh]">
        <h2 className="display text-[clamp(54px,10vw,170px)]">Open your room.</h2>
        <div className="mb-[14vh] mt-[5vh] flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button asChild variant="light">
            <Link href="/sign-up">Create an account</Link>
          </Button>
          <Link
            href="/sign-in"
            className="py-2.5 font-semibold underline underline-offset-4"
          >
            Log in
          </Link>
        </div>
        <footer className="flex-between gap-5 border-t border-on-wall/25 py-6">
          <RoomSign className="w-[92px]" />
          <span>Video meetings in your browser</span>
        </footer>
      </section>
    </main>
  );
}
