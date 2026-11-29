import type React from "react";
import { Icon, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Strike, Tag } from "../kit";
import { colors, headingFont } from "../theme";

const LAYERS = [
  { cue: "theory", label: "תאורטית", color: colors.central, width: 100 },
  { cue: "method", label: "מתודולוגית", color: colors.visual, width: 86 },
  { cue: "critical", label: "ביקורתית", color: colors.critique, width: 72 },
] as const;

/** Not a summary: three layers of understanding, the critical one last. */
export const GoalScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={-1}>
      <div style={{ display: "flex", alignItems: "center", gap: px(90) }}>
        <Pop cue="summary" style={{ position: "relative", padding: px(18) }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: px(10),
              opacity: 1 - 0.55 * cues.at("no"),
            }}
          >
            <Icon
              icon="document"
              size={px(150)}
              strokeWidth={1.3}
              color={colors.muted}
            />
            <Note size={32}>סיכום המאמר</Note>
          </div>
          <Strike amount={cues.at("no", { seconds: 0.5 })} />
        </Pop>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: px(16),
            width: px(640),
          }}
        >
          <Pop cue="theory">
            <Note size={32} color={colors.text}>
              הבנה עמוקה, בשלוש רמות
            </Note>
          </Pop>
          {LAYERS.map((layer) => (
            <Pop key={layer.cue} cue={layer.cue}>
              <div
                style={{
                  width: `${layer.width}%`,
                  padding: `${px(18)}px ${px(30)}px`,
                  borderRadius: px(18),
                  backgroundColor: layer.color,
                  color: colors.background,
                  fontFamily: headingFont,
                  fontSize: px(46),
                  fontWeight: 700,
                }}
              >
                {layer.label}
              </div>
            </Pop>
          ))}
          <Pop cue="write" style={{ marginTop: px(8) }}>
            <Tag color={colors.verbal} size={30}>
              <Icon icon="check" size={px(34)} strokeWidth={2.4} />
              לכתוב את המטלה לגמרי בעצמכם
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
