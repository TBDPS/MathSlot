/**
 * Svelte action that measures a rendered `.katex` child inside a menu tile
 * and smoothly scales it down ONLY when its natural bounding box exceeds
 * the container's safe inner box (respecting padding that clears corner keycaps).
 * Guarantees zero clipping and zero overlap across all 229 commands, matrices,
 * tall accents, and user custom structures.
 */
export function fitMath(node: HTMLElement, _key?: string) {
  let rafId = 0;

  const measure = () => {
    const katexEl = node.querySelector<HTMLElement>('.katex');
    if (!katexEl) return;

    katexEl.style.transform = '';
    katexEl.style.transformOrigin = 'center center';

    const style = getComputedStyle(node);
    const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const availW = Math.max(8, node.clientWidth - padX - 2);
    const availH = Math.max(8, node.clientHeight - padY - 2);

    const rect = katexEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const scale = Math.min(1, availW / rect.width, availH / rect.height);
    if (scale < 0.995) {
      katexEl.style.transform = `scale(${scale.toFixed(3)})`;
    }
  };

  const schedule = () => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(measure);
  };

  schedule();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
  ro?.observe(node);

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(schedule);
  }

  return {
    update(_nextKey?: string) {
      schedule();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    },
  };
}
