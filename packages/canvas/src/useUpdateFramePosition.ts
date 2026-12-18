import { useEffect } from "react";
import { selectionFramePositionChanged } from "@lololabs/easyblocks-core/_internals";

export function createThrottledHandler(callback: (event?: Event) => void) {
  let isTicking = false;
  return (event?: Event) => {
    if (isTicking) return;
    isTicking = true;
    requestAnimationFrame(() => {
      callback(event);
      isTicking = false;
    });
  };
}

export function useUpdateFramePosition(
  node: HTMLElement | null,
  isDisabled: boolean
) {
  useEffect(() => {
    if (isDisabled || !node) return;

    const closestScrollable = node.closest("[data-easyblocks-scrollable-root]");
    const postRect = (containerRect?: DOMRect) => {
      const nodeRect = node.getBoundingClientRect();
      window.parent.postMessage(
        selectionFramePositionChanged(nodeRect, containerRect),
        "*"
      );
    };

    const onWindowScroll = createThrottledHandler(() => {
      postRect(window.document.documentElement.getBoundingClientRect());
    });
    const onResize = createThrottledHandler(() => {
      postRect(closestScrollable?.getBoundingClientRect());
    });
    const onScrollableScroll = createThrottledHandler((event) => {
      const target = event?.target as HTMLElement | null;
      postRect(target?.getBoundingClientRect());
    });

    const resizeObserver = new ResizeObserver(() => {
      onResize();
    });
    resizeObserver.observe(node);

    window.addEventListener("scroll", onWindowScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    closestScrollable?.addEventListener("scroll", onScrollableScroll, {
      passive: true,
    });
    postRect(closestScrollable?.getBoundingClientRect());

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onWindowScroll);
      window.removeEventListener("resize", onResize);
      closestScrollable?.removeEventListener("scroll", onScrollableScroll);
    };
  }, [isDisabled, node]);
}
