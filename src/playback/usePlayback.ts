"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { PlaybackEngine } from "./engine";

let activeStage: string | null = null;
const stageListeners = new Set<() => void>();

export function claimStage(id: string) {
  activeStage = id;
  stageListeners.forEach((listener) => listener());
}

export function releaseStage(id: string) {
  if (activeStage === id) {
    activeStage = null;
    stageListeners.forEach((listener) => listener());
  }
}

export function getActiveStage() {
  return activeStage;
}

export function usePlayback(times: number[], options?: { durationMs?: number; stageId?: string; autoplay?: boolean }) {
  const engineRef = useRef<PlaybackEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new PlaybackEngine({
      times,
      durationMs: options?.durationMs,
    });
  }
  const engine = engineRef.current;
  const timesKey = times.join("|");

  useEffect(() => {
    engine.setTimes(times, engine.getSnapshot().time);
    // timesKey captures the series identity
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timesKey, engine]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => engine.setReducedMotion(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [engine]);

  useEffect(() => () => engine.destroy(), [engine]);

  const snapshot = useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot);

  return useMemo(
    () => ({
      snapshot,
      play: () => {
        if (options?.stageId) claimStage(options.stageId);
        engine.play();
      },
      pause: (user = true) => engine.pause(user),
      replay: () => {
        if (options?.stageId) claimStage(options.stageId);
        engine.replay();
      },
      seekIndex: (index: number) => engine.seekIndex(index),
      seekProgress: (progress: number) => engine.seekProgress(progress),
      seekTime: (time: number) => engine.seekTime(time),
      step: (delta: number) => engine.step(delta),
      setSpeed: (speed: number) => engine.setSpeed(speed),
      setRange: (start: number, end: number) => engine.setRange(start, end),
      markVisibleAutoplay: () => {
        if (options?.stageId) {
          if (activeStage && activeStage !== options.stageId) return;
          claimStage(options.stageId);
        }
        engine.markVisibleAutoplay();
      },
      engine,
    }),
    [engine, options?.stageId, snapshot],
  );
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}
