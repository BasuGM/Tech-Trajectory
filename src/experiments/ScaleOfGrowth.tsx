"use client";

import { useMemo, useState } from "react";
import { POSITIVE_ANNUAL_IDS, getAdapter } from "@/data/adapters";
import { MetricStage } from "@/components/MetricStage";
import { sourceTitle } from "@/lib/sources";

export function ScaleOfGrowth({ compact = false, initialId = "fastest-supercomputer-world" }: { compact?: boolean; initialId?: string }) {
  const [id, setId] = useState(initialId);
  const adapter = getAdapter(id) ?? getAdapter("fastest-supercomputer-world")!;
  const options = useMemo(
    () => POSITIVE_ANNUAL_IDS.map((seriesId) => getAdapter(seriesId)!).filter(Boolean),
    [],
  );

  return (
    <div className={compact ? "" : "experiment-layout"}>
      <MetricStage
        adapter={adapter}
        stageId={`scale-${adapter.id}`}
        allowedViews={["scale", "line"]}
        initialView="scale"
        compact={compact}
        onAdapterChange={setId}
      />
      {!compact ? (
        <aside className="settings-panel">
          <label className="field">
            <span>Dataset</span>
            <select value={adapter.id} onChange={(event) => setId(event.target.value)}>
              {options.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <p className="caption">
            Square area is proportional to the current observation. Zero-start series enter this view at the first positive value.
          </p>
          <p className="caption">Source: {sourceTitle(adapter.sourceId)}</p>
        </aside>
      ) : null}
    </div>
  );
}
