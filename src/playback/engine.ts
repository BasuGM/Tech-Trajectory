import type { PlaybackOptions, PlaybackSnapshot, PlaybackStatus } from "./types";

type Listener = () => void;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export class PlaybackEngine {
  private times: number[];
  private durationMs: number;
  private loop: boolean;
  private listeners = new Set<Listener>();
  private raf = 0;
  private lastStamp = 0;
  private snapshot: PlaybackSnapshot;

  constructor(options: PlaybackOptions) {
    this.times = options.times.slice();
    this.durationMs = options.durationMs ?? 22000;
    this.loop = options.loop ?? false;
    const start = this.times[0] ?? 0;
    this.snapshot = {
      time: start,
      index: 0,
      progress: 0,
      playing: false,
      status: "idle",
      speed: 1,
      rangeStart: 0,
      rangeEnd: Math.max(0, this.times.length - 1),
      userPaused: false,
      reducedMotion: false,
    };
  }

  subscribe = (listener: Listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.snapshot;

  setTimes(times: number[], preserveTime?: number) {
    this.stopLoop();
    this.times = times.slice();
    const start = 0;
    const end = Math.max(0, this.times.length - 1);
    let index = 0;
    if (preserveTime !== undefined) {
      index = this.indexAtOrBefore(preserveTime);
    }
    const time = this.times[index] ?? 0;
    this.patch({
      time,
      index,
      progress: this.progressForIndex(index),
      playing: false,
      status: "paused",
      rangeStart: start,
      rangeEnd: end,
    });
    if (this.snapshot.reducedMotion) this.applyReducedMotionEnd();
  }

  setReducedMotion(reduced: boolean) {
    if (!reduced) {
      if (this.snapshot.reducedMotion) this.patch({ reducedMotion: false });
      return;
    }
    this.applyReducedMotionEnd();
  }

  play() {
    if (this.snapshot.reducedMotion) return;
    if (this.snapshot.index >= this.snapshot.rangeEnd) {
      this.seekIndex(this.snapshot.rangeStart);
    }
    this.patch({ playing: true, status: "playing", userPaused: false });
    this.startLoop();
  }

  pause(user = true) {
    this.stopLoop();
    this.patch({
      playing: false,
      status: this.snapshot.index >= this.snapshot.rangeEnd ? "complete" : "paused",
      userPaused: user ? true : this.snapshot.userPaused,
    });
  }

  replay() {
    this.seekIndex(this.snapshot.rangeStart);
    this.play();
  }

  setSpeed(speed: number) {
    this.patch({ speed: clamp(speed, 0.25, 5) });
  }

  setLoop(loop: boolean) {
    this.loop = loop;
  }

  setRange(start: number, end: number) {
    const rangeStart = clamp(Math.min(start, end), 0, this.times.length - 1);
    const rangeEnd = clamp(Math.max(start, end), 0, this.times.length - 1);
    const index = clamp(this.snapshot.index, rangeStart, rangeEnd);
    this.patch({
      rangeStart,
      rangeEnd,
      index,
      time: this.times[index],
      progress: this.progressForIndex(index, rangeStart, rangeEnd),
    });
  }

  seekIndex(index: number, user = true) {
    const next = clamp(index, this.snapshot.rangeStart, this.snapshot.rangeEnd);
    this.stopLoop();
    this.patch({
      index: next,
      time: this.times[next],
      progress: this.progressForIndex(next),
      playing: false,
      status: next >= this.snapshot.rangeEnd ? "complete" : "paused",
      userPaused: user ? true : this.snapshot.userPaused,
    });
  }

  seekProgress(progress: number, user = true) {
    const { rangeStart, rangeEnd } = this.snapshot;
    const span = Math.max(1, rangeEnd - rangeStart);
    const raw = rangeStart + clamp(progress, 0, 1) * span;
    const index = Math.round(raw);
    this.seekIndex(index, user);
  }

  seekTime(time: number, user = true) {
    this.seekIndex(this.indexAtOrBefore(time), user);
  }

  step(delta: number) {
    this.seekIndex(this.snapshot.index + delta, true);
  }

  markVisibleAutoplay() {
    if (this.snapshot.reducedMotion || this.snapshot.userPaused) return;
    if (this.snapshot.status === "complete") return;
    this.play();
  }

  destroy() {
    this.stopLoop();
    this.listeners.clear();
  }

  private startLoop() {
    if (this.raf) return;
    this.lastStamp = 0;
    const frame = (stamp: number) => {
      if (!this.snapshot.playing) {
        this.raf = 0;
        return;
      }
      if (!this.lastStamp) this.lastStamp = stamp;
      const delta = stamp - this.lastStamp;
      this.lastStamp = stamp;
      this.advance(delta);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  private stopLoop() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.lastStamp = 0;
  }

  private advance(deltaMs: number) {
    const { rangeStart, rangeEnd, speed, index } = this.snapshot;
    const steps = Math.max(1, rangeEnd - rangeStart);
    const msPerStep = this.durationMs / steps / speed;
    const startTime = this.times[rangeStart];
    const endTime = this.times[rangeEnd];
    const timeSpan = Math.max(endTime - startTime, 1e-9);
    const currentTime = this.snapshot.time;
    const nextTime = currentTime + (deltaMs / (this.durationMs / speed)) * timeSpan;

    if (nextTime >= endTime - 1e-9) {
      if (this.loop) {
        this.patch({
          time: startTime,
          index: rangeStart,
          progress: 0,
        });
        return;
      }
      this.stopLoop();
      this.patch({
        time: endTime,
        index: rangeEnd,
        progress: 1,
        playing: false,
        status: "complete",
      });
      return;
    }

    const nextIndex = this.indexAtOrBefore(nextTime);
    this.patch({
      time: nextTime,
      index: Math.max(index, nextIndex),
      progress: (nextTime - startTime) / timeSpan,
    });
    void msPerStep;
  }

  private indexAtOrBefore(time: number) {
    let index = this.snapshot.rangeStart;
    for (let i = this.snapshot.rangeStart; i <= this.snapshot.rangeEnd; i += 1) {
      if (this.times[i] <= time + 1e-9) index = i;
      else break;
    }
    return index;
  }

  private progressForIndex(index: number, rangeStart = this.snapshot.rangeStart, rangeEnd = this.snapshot.rangeEnd) {
    const startTime = this.times[rangeStart];
    const endTime = this.times[rangeEnd];
    const span = Math.max(endTime - startTime, 1e-9);
    return clamp((this.times[index] - startTime) / span, 0, 1);
  }

  private applyReducedMotionEnd() {
    this.stopLoop();
    const index = this.snapshot.rangeEnd;
    this.patch({
      reducedMotion: true,
      time: this.times[index] ?? this.snapshot.time,
      index,
      progress: 1,
      playing: false,
      status: "complete",
      userPaused: true,
    });
  }

  private patch(partial: Partial<PlaybackSnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial };
    this.listeners.forEach((listener) => listener());
  }
}

export function statusLabel(status: PlaybackStatus) {
  if (status === "playing") return "Playing";
  if (status === "complete") return "Complete";
  if (status === "paused") return "Paused";
  return "Ready";
}
