import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { sceneFade } from "./anim";

// 利用 Sequence 内 useVideoConfig().durationInFrames = 本场景时长,做开头/结尾淡入淡出。
export const SceneFade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <AbsoluteFill style={{ opacity: sceneFade(frame, durationInFrames) }}>{children}</AbsoluteFill>;
};
