import type React from "react";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  Counter,
  mix,
  progress,
  useCueFrame,
  useCueProgress,
  useLayout,
} from "../../../lib";
import { bodyFont, colors, headingFont } from "../theme";
import { SceneFrame } from "./SceneFrame";

const DOTS = 40;
const RANKS = [1, 2, 3, 4, 5, 6, 7];

/**
 * "Japan owns almost 7,000 islands; the largest is Honshu, which makes
 * Japan the seventh-largest island in the world."
 * The counter and the dot field start on "7,000", the large island is
 * named on "Honshu", and the rank strip reaches seven on "seventh".
 */
export const IslandsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { format, px } = useLayout();
  const countAt = useCueFrame("count");
  const rankAt = useCueFrame("rank");
  const counted = useCueProgress("count", { seconds: 0.5 });
  const honshu = useCueProgress("honshu", {
    seconds: 0.6,
    ease: "springBouncy",
  });
  const ranked = useCueProgress("rank", { seconds: 0.5 });
  const stacked = format === "portrait";

  // A fixed scatter: the same positions on every frame and every render.
  const dots = useMemo(
    () =>
      Array.from({ length: DOTS }, (_, index) => {
        const angle = index * 2.399963;
        const radius = 16 + 30 * Math.sqrt((index + 1) / DOTS);
        return {
          x: 50 + Math.cos(angle) * radius * 1.25,
          y: 50 + Math.sin(angle) * radius * 0.8,
          size: 2 + ((index * 7) % 5) * 0.7,
        };
      }),
    [],
  );

  return (
    <SceneFrame>
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: px(34),
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: stacked ? "column" : "row",
            alignItems: "center",
            gap: px(40),
          }}
        >
          <div
            style={{
              flexShrink: 0,
              textAlign: stacked ? "center" : "start",
              opacity: counted,
            }}
          >
            <div dir="ltr" style={{ lineHeight: 1 }}>
              <Counter
                name="Island count"
                endValue={7000}
                delay={countAt}
                countDuration={1.4 * fps}
                style={{
                  fontFamily: headingFont,
                  fontSize: px(176),
                  fontWeight: 800,
                  color: colors.text,
                }}
              />
            </div>
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(60),
                fontWeight: 600,
                color: colors.accentAlt,
              }}
            >
              איים
            </div>
          </div>
          <svg
            viewBox="0 0 100 100"
            style={{
              flex: 1,
              width: "100%",
              maxHeight: px(stacked ? 420 : 330),
              overflow: "visible",
            }}
          >
            {dots.map((dot, index) => {
              const shown = progress(frame, {
                delay: countAt + index * 0.03 * fps,
                durationInFrames: 0.4 * fps,
              });
              return (
                <circle
                  key={`${dot.x}-${dot.y}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.size * shown}
                  fill={colors.accent}
                  opacity={0.75}
                />
              );
            })}
            <ellipse
              cx={50}
              cy={50}
              rx={mix(7, 15, honshu)}
              ry={mix(4, 8, honshu)}
              fill={colors.highlight}
              opacity={counted}
              style={{ transformOrigin: "50px 50px", rotate: "-24deg" }}
            />
            <text
              x={50}
              y={98}
              textAnchor="middle"
              fontFamily={headingFont}
              fontSize={11}
              fontWeight={700}
              fill={colors.highlight}
              opacity={Math.min(1, honshu * 1.5)}
            >
              הונשו
            </text>
          </svg>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: stacked ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: px(26),
            opacity: ranked,
          }}
        >
          <div dir="ltr" style={{ display: "flex", gap: px(12) }}>
            {RANKS.map((rank) => {
              const lit = progress(frame, {
                delay: rankAt + rank * 0.07 * fps,
                durationInFrames: 0.3 * fps,
              });
              const last = rank === 7;
              return (
                <div
                  key={rank}
                  style={{
                    width: px(last ? 76 : 58),
                    height: px(last ? 76 : 58),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    fontFamily: headingFont,
                    fontSize: px(last ? 40 : 28),
                    fontWeight: 700,
                    color: last ? colors.background : colors.muted,
                    backgroundColor: last ? colors.highlight : colors.surface,
                    opacity: lit,
                    scale: mix(0.7, 1, lit),
                  }}
                >
                  {rank}
                </div>
              );
            })}
          </div>
          <div
            style={{ fontFamily: bodyFont, fontSize: px(40), fontWeight: 600 }}
          >
            השביעי בגודלו בעולם
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
