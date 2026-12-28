import { Button } from './ui/button';

interface ErrorMessageProps {
  title: string;
  description?: string;
  onRetry?: () => void;
}

const ErrorMessage = ({ title, description, onRetry }: ErrorMessageProps) => (
  <div
    role="alert"
    className="flex w-full max-w-[560px] flex-col items-start gap-4 border border-danger bg-surface p-6 text-ink"
  >
    <h2 className="display text-2xl">{title}</h2>
    {description && <p>{description}</p>}
    {onRetry && <Button onClick={onRetry}>Try again</Button>}
  </div>
);

export default ErrorMessage;
