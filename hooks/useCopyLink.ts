import { useToast } from '@/components/ui/use-toast';

export const useCopyLink = () => {
  const { toast } = useToast();

  return async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      toast({ title: 'Link copied' });
    } catch {
      // The browser refused access, so show the link to copy by hand
      toast({ title: 'Could not copy the link', description: link });
    }
  };
};
