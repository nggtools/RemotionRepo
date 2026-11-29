import type React from "react";
import {
  Icon,
  mix,
  pickByFormat,
  useCueFrame,
  useCueProgress,
  useLayout,
} from "../../../lib";
import { bodyFont, colors } from "../theme";
import { SceneFrame } from "./SceneFrame";

const LINE = "M 20 150 L 80 128 L 140 136 L 200 92 L 260 104 L 320 58 L 380 40";

/**
 * "The results of the graph analysis will be published on a public website."
 * The chart is drawn on "graph", a browser window closes around it on
 * "published", and the badge lands on "public".
 */
export const FindingsScene: React.FC = () => {
  const { format, px } = useLayout();
  const drawn = useCueProgress("graph", { seconds: 1.1, ease: "inOut" });
  const published = useCueProgress("publish", { seconds: 0.7 });
  const open = useCueProgress("public", { seconds: 0.6, ease: "springBouncy" });
  const badgeAt = useCueFrame("public");
  const width = pickByFormat(format, {
    landscape: px(760),
    portrait: px(860),
    square: px(820),
  });

  return (
    <SceneFrame>
      <div style={{ position: "relative", width }}>
        <div
          style={{
            borderRadius: px(26),
            outline: `${px(3)}px solid ${colors.border}`,
            outlineColor: `color-mix(in srgb, ${colors.border} ${published * 100}%, transparent)`,
            backgroundColor: `color-mix(in srgb, ${colors.surface} ${published * 100}%, transparent)`,
            scale: mix(0.94, 1, published),
            overflow: "hidden",
          }}
        >
          <div
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(12),
              padding: `${px(18)}px ${px(22)}px`,
              opacity: published,
            }}
          >
            <div
              style={{
                width: px(16),
                height: px(16),
                borderRadius: "50%",
                backgroundColor: colors.border,
              }}
            />
            <div
              style={{
                width: px(16),
                height: px(16),
                borderRadius: "50%",
                backgroundColor: colors.border,
              }}
            />
            <div
              style={{
                width: px(16),
                height: px(16),
                borderRadius: "50%",
                backgroundColor: colors.border,
              }}
            />
            <div
              style={{
                flex: 1,
                marginInlineStart: px(14),
                height: px(34),
                borderRadius: px(17),
                backgroundColor: colors.surface,
              }}
            />
          </div>
          <svg
            viewBox="0 0 400 180"
            style={{ display: "block", width: "100%" }}
          >
            <path
              d="M 20 20 V 160 H 388"
              fill="none"
              stroke={colors.border}
              strokeWidth={2}
            />
            <path
              d={`${LINE} V 160 H 20 Z`}
              fill={colors.accent}
              opacity={0.16 * Math.max(0, drawn * 2 - 1)}
            />
            <path
              d={LINE}
              fill="none"
              stroke={colors.accent}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - drawn}
            />
            <circle
              cx={380}
              cy={40}
              r={8 * Math.max(0, drawn * 4 - 3)}
              fill={colors.accentAlt}
            />
          </svg>
        </div>
        <div
          style={{
            position: "absolute",
            insetInlineStart: -px(24),
            bottom: -px(30),
            display: "flex",
            alignItems: "center",
            gap: px(14),
            padding: `${px(14)}px ${px(26)}px`,
            borderRadius: px(40),
            backgroundColor: colors.accentAlt,
            color: colors.background,
            fontFamily: bodyFont,
            fontSize: px(36),
            fontWeight: 700,
            opacity: Math.min(1, open * 2),
            scale: mix(0.6, 1, open),
          }}
        >
          <Icon
            icon="globe"
            size={px(44)}
            strokeWidth={2}
            draw
            delay={badgeAt}
          />
          פתוח לציבור
        </div>
      </div>
    </SceneFrame>
  );
};
