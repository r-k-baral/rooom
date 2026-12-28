import Link from 'next/link';

import { Button } from './ui/button';

interface AlertProps {
  title: string;
  description?: string;
}

// A wooden sign on the wall, with the way back under it
const Alert = ({ title, description }: AlertProps) => (
  <section className="wall flex min-h-dvh w-full flex-col items-center justify-center gap-10 p-5">
    <div className="plate flex w-full max-w-[680px] flex-col gap-4 px-6 py-12 sm:px-12 sm:py-16">
      <h1 className="display engraved text-[34px] sm:text-5xl">{title}</h1>
      {description && <p className="text-lg font-medium">{description}</p>}
    </div>
    <Button asChild variant="light">
      <Link href="/">Back to home</Link>
    </Button>
  </section>
);

export default Alert;
