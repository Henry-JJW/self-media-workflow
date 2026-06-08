import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// 加载等宽字体(用于 FIG.01 / 标号等 mono 文本),保证渲染前已就绪、可移植。
// 中文继续用系统 PingFang SC(本机渲染可用);若要完全可移植,把中文字体文件放进 public 再 loadFont。
export const MONO_FAMILY = "GeistMono";

Promise.all([
  loadFont({ family: MONO_FAMILY, url: staticFile("GeistMono-Regular.ttf"), weight: "400" }),
  loadFont({ family: MONO_FAMILY, url: staticFile("GeistMono-Bold.ttf"), weight: "700" }),
]).catch((e) => console.error("font load failed", e));
