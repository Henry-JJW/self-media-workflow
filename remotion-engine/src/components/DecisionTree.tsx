import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { useActiveBeat, useCamera, CamTarget } from "../useBeats";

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
  { from: 0, to: 1 },
  { from: 1, to: 2, label: "不能" },
  { from: 1, to: 5, label: "能" },
  { from: 2, to: 3, label: "有" },
  { from: 2, to: 4, label: "没有" },
  { from: 5, to: 6, label: "不是" },
  { from: 5, to: 9, label: "是" },
  { from: 6, to: 7, label: "有", green: true },
  { from: 6, to: 8, label: "要定制", green: true },
  { from: 9, to: 8, label: "否", green: true },
  { from: 9, to: 10, label: "是·超大规模" },
];

// 每个节拍聚焦的节点 + 镜头目标
const BEAT_NODES: number[][] = [
  [1, 2, 3, 4], // tree_0 左分支:私有化
  [1, 5],       // tree_1 右决策:核心能力
  [6, 7, 8],    // tree_2 SaaS / API
  [9, 10],      // tree_3 自研
];
const BEAT_CAM: CamTarget[] = [
  { cx: 560, cy: 560, s: 1.32 },
  { cx: 1185, cy: 430, s: 1.3 },
  { cx: 1175, cy: 830, s: 1.7 },
  { cx: 1690, cy: 830, s: 1.7 },
];
const OVERVIEW: CamTarget = { cx: 960, cy: 600, s: 1.0 };

const STEP = 4; // 节点建图速度

export const DecisionTree: React.FC<{ starts: number[] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const node = (id: number) => NODES.find((n) => n.id === id)!;
  const reveal = (i: number) => spring({ frame: frame - i * STEP, fps, config: { damping: 200 } });
  const active = useActiveBeat(starts);

  // 镜头:先总览,再随台词推到各分支(关键帧须严格递增)
  const HOLD = 18;
  const camKeys = [0, ...starts.map((s) => s + HOLD)];
  const camTargets = [OVERVIEW, ...BEAT_CAM];
  const transform = useCamera(camKeys, camTargets);

  const focusSet = new Set(BEAT_NODES[active] ?? []);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 70, left: 150, fontFamily: theme.mono, fontSize: 24, letterSpacing: 5, color: theme.green, zIndex: 5 }}>
        FIG.01 — 选型决策路径
      </div>
      <AbsoluteFill style={{ transform, transformOrigin: "0 0" }}>
        <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
          {EDGES.map((e, i) => {
            const a = node(e.from);
            const b = node(e.to);
            const op = interpolate(reveal(e.to), [0, 1], [0, 1]);
            const dim = focusSet.size && !(focusSet.has(e.from) && focusSet.has(e.to)) ? 0.28 : 1;
            const col = e.green ? theme.green : theme.line;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            return (
              <g key={i} opacity={op * dim}>
                <path d={`M ${a.x} ${a.y + 46} C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y - 46}`} stroke={col} strokeWidth={e.green ? 3 : 2} fill="none" />
                {e.label ? (
                  <text x={mx} y={my} fill={e.green ? theme.green : theme.muted} fontSize={22} textAnchor="middle" fontFamily={theme.font} stroke={theme.ink} strokeWidth={6} style={{ paintOrder: "stroke" }}>
                    {e.label}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        {NODES.map((n) => {
          const s = reveal(n.id);
          const baseOp = interpolate(s, [0, 1], [0, 1]);
          const focused = focusSet.has(n.id);
          const dim = focusSet.size && !focused ? 0.32 : 1;
          const sc = interpolate(s, [0, 1], [0.85, 1]) * (focused ? 1.05 : 1);
          const isRec = n.kind === "rec";
          const isDec = n.kind === "dec";
          return (
            <div
              key={n.id}
              style={{
                position: "absolute",
                left: n.x - n.w / 2,
                top: n.y - 46,
                width: n.w,
                height: 92,
                opacity: baseOp * dim,
                transform: `scale(${sc})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "0 18px",
                borderRadius: isRec ? 46 : 12,
                background: isRec ? "rgba(70,224,143,0.16)" : theme.panel,
                border: `2px solid ${focused ? theme.green : isRec ? theme.green : isDec ? theme.line : "#2c3e57"}`,
                boxShadow: focused ? `0 0 0 4px rgba(70,224,143,0.25)` : n.kind === "root" ? `0 0 0 1px ${theme.green}` : undefined,
                color: isRec ? "#d8ffe6" : theme.fg,
                fontSize: 28,
                fontWeight: isRec ? 700 : 500,
              }}
            >
              {n.label}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
