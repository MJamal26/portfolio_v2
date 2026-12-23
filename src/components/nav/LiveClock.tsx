import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

const MINUTE = 60_000;
const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

// One shared timer for every clock on the page, aligned to the start of each minute.
let minute = Math.floor(Date.now() / MINUTE);
let timer = 0;
const listeners = new Set<() => void>();

function schedule() {
  timer = window.setTimeout(() => {
    minute = Math.floor(Date.now() / MINUTE);
    listeners.forEach((listener) => listener());
    schedule();
  }, MINUTE - (Date.now() % MINUTE) + 50);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    minute = Math.floor(Date.now() / MINUTE);
    schedule();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.clearTimeout(timer);
  };
}

const getMinute = () => minute;

/** Current time in Chennai (IST), updated on the minute. */
export function LiveClock({ className }: { className?: string }) {
  const current = useSyncExternalStore(subscribe, getMinute, getMinute);
  const date = new Date(current * MINUTE);
  return (
    <time dateTime={date.toISOString()} className={cn('tabular-nums', className)}>
      {formatter.format(date)}
    </time>
  );
}
