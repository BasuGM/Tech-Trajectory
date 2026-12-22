"use client";

import { useMemo, useState } from "react";
import { dataset } from "@/data/load";
import { PlayerBar } from "@/components/PlayerBar";
import { formatInteger } from "@/lib/format";
import { sourceTitle } from "@/lib/sources";
import { usePlayback } from "@/playback/usePlayback";
import { AutoplayFrame } from "@/components/AutoplayFrame";

function panelId(index: number) {
  const panel = dataset.displays[index];
  return `${panel.year} · ${panel.nominalInches}-inch · ${panel.width}×${panel.height}`;
}

export function ResolutionPlayground({ compact = false }: { compact?: boolean }) {
  const times = useMemo(() => dataset.displays.map((_, index) => index), []);
  const playback = usePlayback(times, { durationMs: 10000, stageId: "resolution" });
  const [compare, setCompare] = useState(3);
  const [split, setSplit] = useState(50);
  const [zoom, setZoom] = useState(8);
  const current = dataset.displays[playback.snapshot.index];
  const other = dataset.displays[compare];
  const maxW = Math.max(...dataset.displays.map((panel) => panel.width));
  const maxH = Math.max(...dataset.displays.map((panel) => panel.height));

  return (
    <div className={compact ? "" : "experiment-layout"}>
      <AutoplayFrame
        className="stage-frame"
        stageId="resolution"
        playing={playback.snapshot.playing}
        onVisible={playback.markVisibleAutoplay}
        onHidden={() => playback.pause(false)}
      >
        <div className="chart-pad chart-block">
          <p className="caption">
            Pixel dimensions are not physical size. Both 2009 iMac panels are kept. Common scale uses the largest panel as 100%.
          </p>
          <div className="display-pair">
            {[current, other].map((panel) => (
              <div key={`${panel.year}-${panel.nominalInches}`} className="pixel-frame">
                <div
                  style={{
                    width: `${(panel.width / maxW) * 80}%`,
                    height: `${(panel.height / maxH) * 180}px`,
                    background: "#25221E",
                    borderRadius: 4,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="split-compare">
            <div style={{ position: "absolute", inset: 0, background: "#E34432", opacity: 0.85 }} />
            <div style={{ position: "absolute", inset: 0, width: `${split}%`, background: "#25221E" }} />
            <input
              aria-label="Comparison divider"
              type="range"
              min={5}
              max={95}
              value={split}
              onChange={(event) => setSplit(Number(event.target.value))}
              style={{ position: "absolute", left: 16, right: 16, bottom: 16, width: "calc(100% - 32px)" }}
            />
          </div>
          <div>
            <div className="caption">Magnifier, {zoom}× pixel block</div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${zoom}, 10px)`, gap: 1, marginTop: 8 }}>
              {Array.from({ length: zoom * zoom }, (_, index) => (
                <div key={index} style={{ width: 10, height: 10, background: index % 2 ? "#E34432" : "#FFB399" }} />
              ))}
            </div>
          </div>
          <p>
            {panelId(playback.snapshot.index)} · {formatInteger(current.pixels)} pixels · {sourceTitle(current.source)}
          </p>
        </div>
        <PlayerBar
          snapshot={playback.snapshot}
          times={times}
          compact
          onPlay={playback.play}
          onPause={() => playback.pause(true)}
          onReplay={playback.replay}
          onStep={playback.step}
          onSeekIndex={playback.seekIndex}
          onSpeed={playback.setSpeed}
          onRange={playback.setRange}
        />
      </AutoplayFrame>
      {!compact ? (
        <aside className="settings-panel">
          <label className="field">
            <span>Compare with</span>
            <select value={compare} onChange={(event) => setCompare(Number(event.target.value))}>
              {dataset.displays.map((panel, index) => (
                <option key={`${panel.year}-${panel.nominalInches}`} value={index}>
                  {panelId(index)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Magnifier size</span>
            <input type="range" min={4} max={16} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
          </label>
        </aside>
      ) : null}
    </div>
  );
}
