import { useEffect, useRef } from 'react';

export function useAutoScroll(
  deps: readonly unknown[],
  enabled = true,
) {
  const ref = useRef<HTMLDivElement | null>(null);
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;

    node.scrollTo({
      top: node.scrollHeight,
      behavior: 'smooth',
    });
  }, [depsKey, enabled]);

  return ref;
}
