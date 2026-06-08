import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { useActiveBeat, useCamera, CamTarget } from "../useBeats";
import { EASE_OUT } from "./anim";

type Kind = "root" | "dec" | "box" | "rec";
type Node = { id: number; x: number; y: number; w: number; label: string; kind: Kind };
type Edge = { from: number; to: number; label?: string; green?: boolean };

const NODES: Node[] = [
  { id: 0, x: 960, y: 150, w: 360, label: "要落地一个大模型场景", kind: "root" },
  { id: 1, x: 960, y: 320, w: 340, label: "数据能不能出公司?", kind: "dec" },
  { id: 2, x: 470, y: 510, w: 320, label: "团队有 GPU / 算法?", kind: "dec" },
  { id: 3, x: 300, y: 720, w: 280, label: "私有化部署开源模型", kind: "box" },
  { id: 4, x: 650, y: 720, w: 300, label: "私有化厂商 / 专网", kind: "box" },
  { id: 5, x: 1410, y: 510, w: 340, label: "是不是核心能力?", kind: "dec" },
  { id: 6, x: 1150, y: 720, w: 300, label: "有现成 SaaS 吗?", kind: "dec" },
  { id: 7, x: 1010, y: 920, w: 240, label: "买 SaaS", kind: "rec" },
  { id: 8, x: 1330, y: 920, w: 240, label: "调公网 API", kind: "rec" },
  { id: 9, x: 1640, y: 720, w: 300, label: "规模大到自研?", kind: "dec" },
  { id: 10, x: 1720, y: 920, w: 240, label: "自研 / 精调", kind: "box" },
];
const EDGES: Edge[] = [
  { from: 0, to: 1 }, { from: 1, to: 2, label: "不能" }, { from: 1, to: 5, label: "能" },
  { from: 2, to: 3, label: "有" }, { from: 2, to: 4, label: "没有" },
  { from: 5, to: 6, label: "不是" }, { from: 5, to: 9, label: "是" },
  { from: 6, to: 7, label: "有", green: true }, { from: 6, to: 8, label: "要定制", green: true },
  { from: 9, to: 8, label: "否", green: true }, { from: 9, to: 10, label: "是·超大规模" },
];
const BEAT_NODES: number[][] = [[1, 2, 3, 4], [1, 5], [6, 7, 8], [9, 10]];
const BEAT_CAM: CamTarget[] = [
  { cx: 560, cy: 560, s: 1.32 }, { cx: 1185, cy: 430, s: 1.3 },
  { cx: 1175, cy: 830, s: 1.7 }, { cx: 1690, cy: 830, s: 1.7 },
];
const OVERVIEW: CamTarget = { cx: 960, cy: 600, s: 1.0 };
const STEP = 5;

export const DecisionTreeB: React.FC<{ starts: number[] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const node = (id: number) => NODES.find((n) => n.id === id)!;
  // 贝塞尔逐节点入场
  const op = (i: number) => interpolate(frame, [i * STEP, i * STEP + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const sc = (i: number) => interpolate(frame, [i * STEP, i * STEP + 16], [0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const active = useActiveBeat(starts);

  const HOLD = 18;
  const transform = useCamera([0, ...starts.map((s) => s + HOLD)], [OVERVIEW, ...BEAT_CAM]);
  const focus = new Set(BEAT_NODES[active] ?? []);
  const pulse = 1 + 0.03 * Math.sin(frame / 6); // 当前节点轻微脉冲

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 70, left: 150, fontFamily: theme.mono, fontSize: 24, letterSpacing: 5, color: theme.green, zIndex: 5 }}>
        FIG.01 — 选型决策路径
      </div>
      <AbsoluteFill style={{ transform, transformOrigin: "0 0" }}>
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          {EDGES.map((e, i) => {
            const a = node(e.from), b = node(e.to);
            const dim = focus.size && !(focus.has(e.from) && focus.has(e.to)) ? 0.26 : 1;
            const col = e.green ? theme.green : theme.line;
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            return (
              <g key={i} opacity={op(e.to) * dim}>
                <path d={`M ${a.x} ${a.y + 46} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y - 46}`} stroke={col} strokeWidth={e.green ? 3 : 2} fill="none" />
                {e.label ? <text x={mx} y={my} fill={e.green ? theme.green : theme.muted} fontSize={22} textAnchor="middle" fontFamily={theme.font} stroke={theme.ink} strokeWidth={6} style={{ paintOrder: "stroke" }}>{e.label}</text> : null}
              </g>
            );
          })}
        </svg>
        {NODES.map((n) => {
          const focused = focus.has(n.id);
          const dim = focus.size && !focused ? 0.3 : 1;
          const isRec = n.kind === "rec", isDec = n.kind === "dec";
          return (
            <div key={n.id} style={{
              position: "absolute", left: n.x - n.w / 2, top: n.y - 46, width: n.w, height: 92,
              opacity: op(n.id) * dim, transform: `scale(${sc(n.id) * (focused ? pulse : 1)})`,
              display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 18px",
              borderRadius: isRec ? 46 : 12, background: isRec ? "rgba(70,224,143,0.16)" : theme.panel,
              border: `2px solid ${focused ? theme.green : isRec ? theme.green : isDec ? theme.line : "#2c3e57"}`,
              boxShadow: focused ? `0 0 0 4px rgba(70,224,143,0.25)` : n.kind === "root" ? `0 0 0 1px ${theme.green}` : undefined,
              color: isRec ? "#d8ffe6" : theme.fg, fontSize: 28, fontWeight: isRec ? 700 : 500,
            }}>{n.label}</div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
