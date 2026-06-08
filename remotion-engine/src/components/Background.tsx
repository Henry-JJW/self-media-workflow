import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "../theme";

// 蓝图栅格 + 边框,作为所有镜头的统一底
export const Background: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(1400px 800px at 80% -10%, #16243a 0%, rgba(20,32,52,0) 60%), linear-gradient(168deg, ${theme.ink} 0%, ${theme.ink2} 100%)`,
        fontFamily: theme.font,
        color: theme.fg,
      }}
    >
      <svg
        width="1920"
        height="1080"
        style={{ position: "absolute", inset: 0, opacity: 0.5 }}
      >
        <defs>
          <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M60 0H0V60" fill="none" stroke={theme.gridLine} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#grid)" />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 64,
          border: `1px solid ${theme.line}`,
          borderRadius: 3,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};
