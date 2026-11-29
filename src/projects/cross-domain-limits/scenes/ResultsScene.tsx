import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Tag } from "../kit";
import { colors, headingFont } from "../theme";

/**
 * Visual-task performance by condition. The narration gives no figures, so
 * the bars are schematic and say so: three stay high, one collapses.
 */
export const ResultsScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const collapse = cues.at("collapse", { seconds: 1.1, ease: "inOut" });
  const bars = [
    {
      label: "2 ספרות",
      shown: cues.at("two"),
      height: 0.9,
      color: colors.visual,
    },
    {
      label: "מספר הטלפון",
      shown: cues.at("phone"),
      height: 0.88,
      color: colors.visual,
    },
    {
      label: "7 ספרות · נזכרו נכון",
      shown: cues.at("bottom"),
      height: 0.8,
      color: colors.visual,
    },
    {
      label: "7 ספרות · טעות בזכירה",
      shown: cues.at("bottom", { seconds: 0.9 }),
      height: mix(0.8, 0.28, collapse),
      color: collapse > 0.3 ? colors.critique : colors.visual,
    },
  ];
  const plot = px(270);

  return (
    <SceneFrame chapter={2}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "flex-end",
          gap: px(36),
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: px(10),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
            <Note
              size={28}
              color={colors.text}
              style={{ fontFamily: headingFont }}
            >
              ביצוע במטלה החזותית
            </Note>
            <Note size={20}>המחשה סכמטית, לא נתוני המאמר</Note>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: px(26),
              height: plot,
              borderBottom: `${px(3)}px solid ${colors.border}`,
            }}
          >
            {bars.map((bar) => (
              <div
                key={bar.label}
                style={{
                  flex: 1,
                  height: plot * bar.height,
                  borderRadius: `${px(14)}px ${px(14)}px 0 0`,
                  backgroundColor: bar.color,
                  scale: `1 ${bar.shown}`,
                  transformOrigin: "center bottom",
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", gap: px(26) }}>
            {bars.map((bar, index) => (
              <div
                key={bar.label}
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontFamily: headingFont,
                  fontSize: px(23),
                  fontWeight: 600,
                  lineHeight: 1.2,
                  color:
                    index === 3 && cues.passed("wrong")
                      ? colors.critique
                      : colors.text,
                  opacity: bar.shown,
                }}
              >
                {bar.label}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            width: px(330),
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: px(18),
            paddingBottom: px(60),
          }}
        >
          <Pop cue="phone" seconds={0.8}>
            <Tag color={colors.visual} size={26}>
              כמעט לא נפגע
            </Tag>
          </Pop>
          <Pop cue="collapse" from="scale" ease="springBouncy">
            <Tag color={colors.critique} solid size={34}>
              קריסה
            </Tag>
          </Pop>
          <Pop cue="overload">
            <Note size={28} color={colors.text}>
              רק כשהעומס המילולי בפועל הכריע את המערכת
            </Note>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
