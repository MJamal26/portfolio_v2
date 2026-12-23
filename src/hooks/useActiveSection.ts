import { useEffect, useState } from 'react';

/**
 * Which of the given section ids sits under the middle of the viewport.
 * `ids` must be a stable array (a module constant). Pass `null` as `routeKey`
 * to switch tracking off (e.g. on routes without these sections); pass the
 * pathname otherwise so tracking restarts after navigation.
 */
export function useActiveSection(ids: readonly string[], routeKey: string | null): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (routeKey === null) return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        setActive(ids.find((id) => visible.get(id)) ?? null);
      },
      // A thin band across the middle of the viewport.
      { rootMargin: '-45% 0px -54% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids, routeKey]);

  return routeKey === null ? null : active;
}
