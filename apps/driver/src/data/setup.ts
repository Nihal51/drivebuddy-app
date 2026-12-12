/**
 * First start: the setup page (app/setup.tsx) comes before login, once —
 * "run in the background" first, then job alerts, then location — so a new
 * driver's phone is ready before his first job, not when one is missed.
 */

import { useEffect, useState } from 'react';

import { readStored, writeStored } from '@/lib/storage';

const KEY = 'dbd.setupDone';

export const setupDone = async () => (await readStored(KEY)) === '1';
export const markSetupDone = () => writeStored(KEY, '1');

/** null while reading; false = show the setup page first. */
export function useSetupDone(): boolean | null {
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => {
    void setupDone().then(setDone);
  }, []);
  return done;
}
