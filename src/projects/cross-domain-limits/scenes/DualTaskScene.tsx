import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Tag,
  useStagger,
} from "../kit";
import { colors, headingFont } from "../theme";

const ARRAY = [0, 1, 2, 3] as const;

const SquareArray: React.FC<{ readonly changed?: number }> = ({ changed }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: px(10),
        padding: px(12),
        borderRadius: px(16),
        backgroundColor: colors.surface,
      }}
    >
      {ARRAY.map((index) => (
        <Square
          key={index}
          index={index === 1 && changed !== undefined ? 4 : index}
          size={44}
          style={
            index === 1 && changed !== undefined
              ? {
                  outline: `${px(4)}px solid ${colors.text}`,
                  outlineOffset: px(3),
                }
              : undefined
          }
        />
      ))}
    </div>
  );
};

const Track: React.FC<{
  readonly label: string;
  readonly color: string;
  readonly children: React.ReactNode;
}> = ({ label, color, children }) => {
  const { px } = useLayout();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: px(24) }}>
      <div
        style={{
          width: px(150),
          fontFamily: headingFont,
          fontSize: px(34),
          fontWeight: 700,
          color,
        }}
      >
        {label}
      </div>
      <div
        style={{
          flex: 1,
          height: px(130),
          display: "flex",
          alignItems: "center",
          gap: px(18),
          padding: `0 ${px(24)}px`,
          borderRadius: px(20),
          outline: `${px(3)}px solid ${color}`,
          backgroundColor: `color-mix(in srgb, ${color} 7%, transparent)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/**
 * One trial of the dual task as two tracks that run at the same time:
 * digits held on the verbal track, a change-detection array on the visual.
 */
export const DualTaskScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const squares = cues.at("squares", { seconds: 0.5 });
  const changed = cues.at("squares", { seconds: 1.6, ease: "inOut" });

  return (
    <SceneFrame chapter={1}>
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: px(22),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: px(18) }}>
          <Pop cue="dual">
            <Tag color={colors.central} solid size={32}>
              מטלה כפולה
            </Tag>
          </Pop>
          <Pop cue="dual" seconds={0.9}>
            <Tag color={colors.central} size={26} ltr>
              Dual Task
            </Tag>
          </Pop>
          <Pop cue="compete">
            <Note size={28}>שתי המערכות מתחרות באותו זמן</Note>
          </Pop>
        </div>
        <div
          style={{
            opacity: cues.at("compete"),
            display: "flex",
            flexDirection: "column",
            gap: px(22),
          }}
        >
          <Track label="מילולי" color={colors.verbal}>
            {SEVEN_DIGITS.map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={50}
                shown={stagger("digits", index, 0.13)}
              />
            ))}
            <Pop cue="hold" style={{ marginInlineStart: "auto" }}>
              <Tag color={colors.verbal} size={24}>
                מחזיקים בראש
              </Tag>
            </Pop>
          </Track>
          <Track label="חזותי" color={colors.visual}>
            <div style={{ opacity: squares, scale: mix(0.8, 1, squares) }}>
              <SquareArray />
            </div>
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(46),
                color: colors.muted,
                opacity: changed,
              }}
            >
              ←
            </div>
            <div style={{ opacity: changed, scale: mix(0.8, 1, changed) }}>
              <SquareArray changed={1} />
            </div>
            <Pop
              cue="squares"
              seconds={1.8}
              style={{ marginInlineStart: "auto" }}
            >
              <Tag color={colors.visual} size={24}>
                מה השתנה?
              </Tag>
            </Pop>
          </Track>
        </div>
      </div>
    </SceneFrame>
  );
};
