import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { useActiveBeat } from "../useBeats";

const DIMS = ["上线速度", "成本量级", "数据安全", "定制能力", "适合谁"];
const COLS = [
  { name: "调公网 API", cells: ["快", "按量·中", "出公网 ⚠️", "高", "要定制·可脱敏"] },
  { name: "买 SaaS", cells: ["最快", "订阅·低", "托管 ⚠️", "低", "通用·求快"] },
  { name: "私有化", cells: ["慢", "高", "最可控 ✅", "高", "强合规·不出域"] },
  { name: "自研", cells: ["最慢", "最高", "最可控 ✅", "最高", "超大规模"] },
];

export const ComparisonTable: React.FC<{ starts: number[] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = useActiveBeat(starts);
  const labelCol = 300;
  const colW = 360;
  const rowH = 104;

  const colIn = (i: number) => interpolate(spring({ frame: frame - starts[i], fps, config: { damping: 200 } }), [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: theme.mono, fontSize: 26, letterSpacing: 5, color: theme.green, marginBottom: 30 }}>
        四条路径,摆一起看
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `${labelCol}px repeat(4, ${colW}px)` }}>
        <div />
        {COLS.map((c, i) => {
          const on = active === i;
          return (
            <div key={i} style={{ opacity: colIn(i), height: rowH, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 700, color: on ? theme.green : "#fff", transform: on ? "scale(1.06)" : "scale(1)", filter: i < active || i > active ? (i === active ? "none" : "opacity(0.55)") : "none", background: on ? "rgba(70,224,143,0.12)" : "transparent", borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
              {c.name}
            </div>
          );
        })}
        {DIMS.map((d, r) => (
          <React.Fragment key={r}>
            <div style={{ height: rowH, display: "flex", alignItems: "center", fontSize: 30, color: theme.muted, borderTop: `1px solid ${theme.line}` }}>{d}</div>
            {COLS.map((c, i) => {
              const on = active === i;
              return (
                <div key={i} style={{ opacity: colIn(i) * (on || active < 0 ? 1 : 0.5), height: rowH, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, color: theme.fg, borderTop: `1px solid ${theme.line}`, background: on ? "rgba(70,224,143,0.07)" : "transparent" }}>
                  {c.cells[r]}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};
