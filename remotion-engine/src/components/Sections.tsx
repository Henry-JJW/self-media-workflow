import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { useReveal, useActiveBeat } from "../useBeats";

const Pad: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ padding: 150, justifyContent: "center" }}>{children}</AbsoluteFill>
);
const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: theme.mono, fontSize: 26, letterSpacing: 6, color: theme.green, textTransform: "uppercase", marginBottom: 28 }}>
    {children}
  </div>
);

// 片头(无声,内部自走)
export const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 4, fps, config: { damping: 200 } });
  const b = spring({ frame: frame - 16, fps, config: { damping: 200 } });
  return (
    <Pad>
      <Kicker>Enterprise AI · 选型决策</Kicker>
      <div style={{ opacity: a, transform: `translateY(${interpolate(a, [0, 1], [24, 0])}px)`, fontSize: 110, fontWeight: 800, lineHeight: 1.1 }}>
        API / 私有化 / SaaS / 自研
        <br />
        <span style={{ color: "#fff" }}>到底选哪个?</span>
      </div>
      <div style={{ opacity: b, marginTop: 36, fontSize: 40, color: theme.fgSoft }}>
        先问 3 个问题,选对路线,<span style={{ color: theme.green }}>少烧几十万</span>
      </div>
    </Pad>
  );
};

// 通用:多行逐句漏出 + 当前句强调
const Lines: React.FC<{ starts: number[]; kicker?: string; lines: React.ReactNode[]; size?: number }> = ({ starts, kicker, lines, size = 56 }) => {
  const active = useActiveBeat(starts);
  return (
    <Pad>
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      {lines.map((ln, i) => {
        const rv = useReveal(starts[i] ?? 0);
        const on = active === i;
        return (
          <div key={i} style={{ ...rv, fontSize: size, lineHeight: 1.5, padding: "16px 0", color: on ? "#fff" : theme.fgSoft, opacity: (rv.opacity as number) * (i <= active ? 1 : 0), transform: `${rv.transform} scale(${on ? 1.02 : 1})`, transformOrigin: "left center", fontWeight: on ? 700 : 500 }}>
            {ln}
          </div>
        );
      })}
    </Pad>
  );
};

export const HookText: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines
    starts={starts}
    size={70}
    lines={[
      <span>很多公司上大模型,<span style={{ color: theme.muted }}>第一步就错了</span>——纠结用哪个模型。</span>,
      <span>其实第一个该问的不是模型,是<span style={{ color: theme.green }}>数据能不能出公司</span>。</span>,
    ]}
  />
);

export const PointCard: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines
    starts={starts}
    kicker="选错模型 vs 选错路线"
    size={54}
    lines={[
      <span>选错<b>模型</b> → 换一下就行</span>,
      <span>选错<b style={{ color: theme.green }}>路线</b> → 几个月和几十万就没了</span>,
    ]}
  />
);

export const MantraCard: React.FC<{ starts: number[] }> = ({ starts }) => (
  <Lines
    starts={starts}
    kicker="一句话口诀"
    size={52}
    lines={[
      <span>先问数据能不能<b style={{ color: theme.green }}>出门</b>?</span>,
      <span>不能 → <b style={{ color: theme.green }}>私有化</b>;能 → 看是不是核心能力</span>,
      <span>不是 → <b style={{ color: theme.green }}>买 SaaS / 调 API</b>;是且规模巨大 → 自研</span>,
    ]}
  />
);

export const PitfallList: React.FC<{ starts: number[] }> = ({ starts }) => {
  const items = [
    ["API", "账单失控 + 数据合规"],
    ["SaaS", "定制天花板 + 涨价"],
    ["私有化", "总拥有成本被低估"],
    ["自研", "多数企业用不上,易烂尾"],
  ];
  const active = useActiveBeat(starts);
  return (
    <Pad>
      <Kicker>四条路的坑</Kicker>
      {items.map((it, i) => {
        const rv = useReveal(starts[i] ?? 0);
        const on = active === i;
        return (
          <div key={i} style={{ ...rv, display: "flex", alignItems: "baseline", gap: 28, padding: "20px 0", borderBottom: `1px solid ${theme.line}`, opacity: (rv.opacity as number) * (i <= active ? 1 : 0), transform: `${rv.transform} scale(${on ? 1.03 : 1})`, transformOrigin: "left center" }}>
            <div style={{ fontFamily: theme.mono, fontSize: 36, color: theme.green, minWidth: 220 }}>{it[0]}</div>
            <div style={{ fontSize: 48, color: on ? "#fff" : theme.fgSoft, fontWeight: on ? 700 : 500 }}>{it[1]}</div>
          </div>
        );
      })}
    </Pad>
  );
};

export const Outro: React.FC = () => {
  const a = useReveal(4);
  const b = useReveal(20);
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
