import { useEffect, useState } from 'react';

// Upright phones and tablets: too narrow to put people beside the speaker
const QUERY = '(max-width: 1023px) and (orientation: portrait)';

export const useIsNarrow = () => {
  const [isNarrow, setIsNarrow] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const update = () => setIsNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isNarrow;
};
