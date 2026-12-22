"use client";

import { useEffect, useRef } from "react";
import { getActiveStage, releaseStage } from "./usePlayback";

export function useAutoplayStage(
  stageId: string,
  enabled: boolean,
  onVisible: () => void,
  onHidden: () => void,
) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const visible = Boolean(
          entry?.isIntersecting &&
            (entry.intersectionRatio >= 0.45 || entry.intersectionRect.height >= window.innerHeight * 0.45),
        );
        visibleRef.current = visible;
        if (visible && document.visibilityState === "visible") onVisible();
        if (!visible) onHidden();
      },
      { threshold: [0, 0.6, 1] },
    );
    observer.observe(node);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") onHidden();
      else if (visibleRef.current) onVisible();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      releaseStage(stageId);
    };
  }, [enabled, onHidden, onVisible, stageId]);

  return ref;
}

export function isStageActive(stageId: string) {
  const active = getActiveStage();
  return !active || active === stageId;
}
