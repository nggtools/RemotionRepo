import type React from "react";
import { mix, useCueProgress, useLayout, useScene } from "../../../lib";
import { colors, headingFont } from "../theme";
import { SceneFrame } from "./SceneFrame";

const Token: React.FC<{
  readonly label: string;
  readonly color: string;
  readonly side: 1 | -1;
  readonly shown: number;
  readonly inward: number;
}> = ({ label, color, side, shown, inward }) => {
  const { px } = useLayout();
  const distance = mix(px(330), px(60), inward) * side;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        padding: `${px(12)}px ${px(28)}px`,
        borderRadius: px(40),
        backgroundColor: color,
        color: colors.background,
        fontFamily: headingFont,
        fontSize: px(42),
        fontWeight: 700,
        whiteSpace: "nowrap",
        opacity: Math.min(1, shown * 2),
        translate: `calc(-50% + ${distance}px) calc(-50% + ${(1 - shown) * px(30)}px)`,
        scale: mix(0.7, 1, shown) * mix(1, 0.66, inward),
      }}
    >
      {label}
    </div>
  );
};

/**
 * "These theories suggest that people have needs and/or desires that they
 * internalise as they mature."
 * A person as a core with rings: two tokens appear on "needs" and
 * "desires", move inside on "internalise", and the rings widen on "mature".
 */
export const NeedsScene: React.FC = () => {
  const { px } = useLayout();
  const { progress: sceneProgress } = useScene();
  const needs = useCueProgress("needs", { seconds: 0.5, ease: "springBouncy" });
  const wants = useCueProgress("wants", { seconds: 0.5, ease: "springBouncy" });
  const inward = useCueProgress("internalise", { seconds: 0.9, ease: "inOut" });
  const mature = useCueProgress("mature", { seconds: 1.2 });
  const size = px(560);
  const settled = Math.min(1, sceneProgress * 6);

  return (
    <SceneFrame>
      <div style={{ position: "relative", width: "100%", height: size }}>
        <svg
          viewBox="0 0 200 200"
          width={size}
          height={size}
          style={{
            position: "absolute",
            left: "50%",
            top: 0,
            translate: "-50% 0px",
            overflow: "visible",
          }}
        >
          {[0, 1, 2].map((ring) => (
            <circle
              key={ring}
              cx={100}
              cy={100}
              r={mix(46, 46 + (ring + 1) * 17, mature)}
              fill="none"
              stroke={colors.accent}
              strokeWidth={1.6}
              opacity={(0.7 - ring * 0.2) * Math.max(settled * 0.35, mature)}
            />
          ))}
          <circle
            cx={100}
            cy={100}
            r={mix(30, 46, settled)}
            fill={colors.backgroundAlt}
            stroke={colors.accent}
            strokeWidth={2.4}
          />
        </svg>
        <Token
          label="צרכים"
          color={colors.accentAlt}
          side={1}
          shown={needs}
          inward={inward}
        />
        <Token
          label="רצונות"
          color={colors.highlight}
          side={-1}
          shown={wants}
          inward={inward}
        />
      </div>
    </SceneFrame>
  );
};
