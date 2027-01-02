import { useLayoutEffect, useRef } from "react";

// Shrink a fixed composition as one unit. Text wrapping and image crops
// therefore stay in the same coordinate system on phones, desktop and A4.
export function usePaperScale() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const el = root.current;
    function resize() {
      const sheet = el.querySelector(".sheet");
      if (!sheet || !el.clientWidth) return;
      const naturalWidth = parseFloat(getComputedStyle(sheet).width);
      if (naturalWidth)
        el.style.setProperty(
          "--scale",
          parseFloat(getComputedStyle(el).width) / naturalWidth,
        );
    }
    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return root;
}
