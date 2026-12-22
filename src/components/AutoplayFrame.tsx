"use client";

import { useCallback } from "react";
import { useAutoplayStage } from "@/playback/useAutoplayStage";

export function AutoplayFrame({
  stageId,
  playing,
  onVisible,
  onHidden,
  children,
  className,
}: {
  stageId: string;
  playing: boolean;
  onVisible: () => void;
  onHidden: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  const handleVisible = useCallback(() => onVisible(), [onVisible]);
  const handleHidden = useCallback(() => {
    if (playing) onHidden();
  }, [onHidden, playing]);
  const ref = useAutoplayStage(stageId, true, handleVisible, handleHidden);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
