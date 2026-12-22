export type PlaybackStatus = "idle" | "playing" | "paused" | "complete";

export type PlaybackSnapshot = {
  time: number;
  index: number;
  progress: number;
  playing: boolean;
  status: PlaybackStatus;
  speed: number;
  rangeStart: number;
  rangeEnd: number;
  userPaused: boolean;
  reducedMotion: boolean;
};

export type PlaybackOptions = {
  times: number[];
  durationMs?: number;
  autoplay?: boolean;
  loop?: boolean;
};
