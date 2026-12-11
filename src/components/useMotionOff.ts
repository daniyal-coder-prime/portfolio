import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/** True when the visitor asked for less motion, through the OS or the page toggle. */
export function useMotionOff(): boolean {
  const reduced = useReducedMotion();
  const [off, setOff] = useState(false);

  useEffect(() => {
    const read = () => setOff(document.documentElement.dataset.motion === 'off');
    read();
    window.addEventListener('motionpref', read);
    return () => window.removeEventListener('motionpref', read);
  }, []);

  return Boolean(reduced) || off;
}
