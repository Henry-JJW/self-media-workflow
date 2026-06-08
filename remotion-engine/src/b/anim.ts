import { Easing, interpolate } from "remotion";

// 官方推荐:interpolate + Easing.bezier 驱动动画(非 spring)。
// 这条是"干脆的 UI 入场"曲线(强 ease-out、无过冲)。
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// 从 start 帧起,在 dur 帧内淡入 + 上移(贝塞尔)
export const revealAt = (frame: number, start: number, dur = 14) => ({
  opacity: interpolate(frame, [start, start + dur], [0, 1], { ...clamp, easing: EASE_OUT }),
  transform: `translateY(${interpolate(frame, [start, start + dur], [30, 0], { ...clamp, easing: EASE_OUT })}px)`,
});

// 场景级:开头淡入、结尾淡出(交叉过场)
export const sceneFade = (frame: number, total: number, fade = 12): number =>
  Math.min(
    interpolate(frame, [0, fade], [0, 1], clamp),
    interpolate(frame, [total - fade, total], [1, 0], clamp),
  );

// 打字机:按帧切片字符串(官方:用切片,不要逐字 opacity)
export const typed = (frame: number, text: string, start: number, charsPerSec = 26, fps = 30): string => {
  const n = Math.floor(interpolate(frame, [start, start + (text.length / charsPerSec) * fps], [0, text.length], clamp));
  return text.slice(0, Math.max(0, n));
};
