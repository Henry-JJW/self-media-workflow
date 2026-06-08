import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import { useActiveBeat } from "../useBeats";
import { revealAt, typed } from "./anim";

const Pad: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ padding: 150, justifyContent: "center", fontFamily: theme.font }}>{children}</AbsoluteFill>
);
const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: theme.mono, fontSize: 26, letterSpacing: 6, color: theme.green, textTransform: "uppercase", marginBottom: 28 }}>
    {children}
  </div>
);

// 闪烁光标
const Cursor: React.FC = () => {
  const frame = useCurrentFrame();
  return <span style={{ opacity: Math.floor(frame / 15) % 2 ? 0 : 1, color: theme.green }}>▍</span>;
};

export const TitleCardB: React.FC = () => {
  const frame = useCurrentFrame();
  const line = typed(frame, "API / 私有化 / SaaS / 自研?", 6);
  const sub = revealAt(frame, 60, 18);
  return (
    <Pad>
      <Kicker>Enterprise AI · 选型决策</Kicker>
      <div style={{ fontSize: 104, fontWeight: 800, lineHeight: 1.12, minHeight: 240 }}>
        {line}
        {line.length < 16 ? <Cursor /> : null}
      </div>
      <div style={{ ...sub, marginTop: 30, fontSize: 40, color: theme.fgSoft }}>
        先问 3 个问题,选对路线,<span style={{ color: theme.green }}>少烧几十万</span>
      </div>
    </Pad>
  );
};

// 通用逐句漏出(贝塞尔),当前句加重
const Lines: React.FC<{ starts: number[]; kicker?: string; lines: React.ReactNode[]; size?: number }> = ({ starts, kicker, lines, size = 56 }) => {
  const frame = useCurrentFrame();
  const active = useActiveBeat(starts);
  return (
    <Pad>
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      {lines.map((ln, i) => {
        const rv = revealAt(frame, starts[i] ?? 0, 16);
        const on = active === i;
        return (
          <div key={i} style={{ ...rv, fontSize: size, lineHeight: 1.5, padding: "16px 0", color: on ? "#fff" : theme.fgSoft, fontWeight: on ? 700 : 500, transform: `${rv.transform} scale(${on ? 1.02 : 1})`, transformOrigin: "left center" }}>
            {ln}
          </div>
        );
      })}
    </Pad>
  );
};

export const HookB: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines starts={starts} size={68} lines={[
    <span>很多公司上大模型,<span style={{ color: theme.muted }}>第一步就错了</span>——纠结用哪个模型。</span>,
    <span>第一个该问的不是模型,是<span style={{ color: theme.green }}>数据能不能出公司</span>。</span>,
  ]} />
);

export const PointB: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines starts={starts} kicker="选错模型 vs 选错路线" size={54} lines={[
    <span>选错<b>模型</b> → 换一下就行</span>,
    <span>选错<b style={{ color: theme.green }}>路线</b> → 几个月和几十万就没了</span>,
  ]} />
);

export const MantraB: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines starts={starts} kicker="一句话口诀" size={52} lines={[
    <span>先问数据能不能<b style={{ color: theme.green }}>出门</b>?</span>,
    <span>不能 → <b style={{ color: theme.green }}>私有化</b>;能 → 看是不是核心能力</span>,
    <span>不是 → <b style={{ color: theme.green }}>买 SaaS / 调 API</b>;是且规模巨大 → 自研</span>,
  ]} />
);

export const PitfallB: React.FC<{ starts: number[] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const active = useActiveBeat(starts);
  const items = [["API", "账单失控 + 数据合规"], ["SaaS", "定制天花板 + 涨价"], ["私有化", "总拥有成本被低估"], ["自研", "多数企业用不上,易烂尾"]];
  return (
    <Pad>
      <Kicker>四条路的坑</Kicker>
      {items.map((it, i) => {
        const rv = revealAt(frame, starts[i] ?? 0, 14);
        const on = active === i;
        return (
          <div key={i} style={{ ...rv, display: "flex", alignItems: "baseline", gap: 28, padding: "20px 0", borderBottom: `1px solid ${theme.line}`, transform: `${rv.transform} scale(${on ? 1.03 : 1})`, transformOrigin: "left center" }}>
            <div style={{ fontFamily: theme.mono, fontSize: 36, color: theme.green, minWidth: 220 }}>{it[0]}</div>
            <div style={{ fontSize: 48, color: on ? "#fff" : theme.fgSoft, fontWeight: on ? 700 : 500 }}>{it[1]}</div>
          </div>
        );
      })}
    </Pad>
  );
};

export const OutroB: React.FC = () => {
  const frame = useCurrentFrame();
  const a = revealAt(frame, 4, 18);
  const b = revealAt(frame, 24, 18);
  return (
    <Pad>
      <div style={{ ...a, fontSize: 84, fontWeight: 800 }}>
        《企业大模型落地<span style={{ color: theme.green }}>避坑工具包</span>》
      </div>
      <div style={{ ...b, marginTop: 40, fontSize: 46, color: theme.fgSoft }}>
        关注后私信 <span style={{ color: "#fff", fontWeight: 700 }}>「落地」</span> 免费领 · 我是【大模型落地笔记】
      </div>
    </Pad>
  );
};
