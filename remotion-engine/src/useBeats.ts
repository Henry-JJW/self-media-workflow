import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// 把每个节拍的时长(帧)换成累计起始帧
export const cumStarts = (durs: number[]): number[] => {
  const s: number[] = [];
  let a = 0;
  for (const d of durs) {
    s.push(a);
    a += d;
  }
  return s;
};

// 第 i 个元素从 startFrame 起"漏出"(淡入 + 上移)
export const useReveal = (startFrame: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - startFrame, fps, config: { damping: 200 } });
  return {
    opacity: interpolate(s, [0, 1], [0, 1]),
    transform: `translateY(${interpolate(s, [0, 1], [26, 0])}px)`,
  };
};

// 当前激活到第几个节拍(用于聚焦/高亮)
export const useActiveBeat = (starts: number[]): number => {
  const frame = useCurrentFrame();
  let i = 0;
  for (let k = 0; k < starts.length; k++) {
    if (frame >= starts[k]) i = k;
  }
  return i;
};

export type CamTarget = { cx: number; cy: number; s: number };

// 镜头:在各关键帧之间平滑推移,把 (cx,cy) 放到画面中心并放大 s 倍
export const useCamera = (keys: number[], targets: CamTarget[]): string => {
  const frame = useCurrentFrame();
  if (keys.length < 2) return "none";
  const e = {
    extrapolateLeft: "clamp" as const,
    extrapolateRight: "clamp" as const,
    easing: Easing.inOut(Easing.cubic),
  };
  const cx = interpolate(frame, keys, targets.map((t) => t.cx), e);
  const cy = interpolate(frame, keys, targets.map((t) => t.cy), e);
  const s = interpolate(frame, keys, targets.map((t) => t.s), e);
  return `translate(${960 - cx * s}px, ${540 - cy * s}px) scale(${s})`;
};
