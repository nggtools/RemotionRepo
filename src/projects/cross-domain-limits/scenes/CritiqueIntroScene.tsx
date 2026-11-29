import type React from "react";
import { Icon, mix, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Tag } from "../kit";
import { colors, headingFont } from "../theme";

/** The conclusion, approved at first, goes under the magnifying glass. */
export const CritiqueIntroScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const sweep = cues.at("evidence", { seconds: 2.4, ease: "inOut" });
  const doubt = cues.at("question", { seconds: 0.5 });

  return (
    <SceneFrame chapter={3}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: px(26),
        }}
      >
        <Pop cue="convincing" style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(28),
              padding: `${px(30)}px ${px(46)}px`,
              borderRadius: px(26),
              backgroundColor: colors.surface,
              outline: `${px(4)}px solid color-mix(in srgb, ${colors.critique} ${doubt * 100}%, ${colors.visual})`,
            }}
          >
            <div
              style={{
                width: px(96),
                height: px(96),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "50%",
                backgroundColor: doubt > 0.5 ? colors.critique : colors.visual,
                color: colors.background,
                fontFamily: headingFont,
                fontSize: px(64),
                fontWeight: 800,
                scale: mix(1, 1.12, doubt),
              }}
            >
              {doubt > 0.5 ? (
                "?"
              ) : (
                <Icon icon="check" size={px(60)} strokeWidth={2.8} />
              )}
            </div>
            <div>
              <Note size={26}>המסקנה</Note>
              <div
                style={{
                  fontFamily: headingFont,
                  fontSize: px(54),
                  fontWeight: 700,
                }}
              >
                משאב מרכזי משותף
              </div>
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              top: -px(40),
              insetInlineStart: `${mix(-8, 88, sweep)}%`,
              opacity: cues.at("critical"),
            }}
          >
            <Icon
              icon="search"
              size={px(150)}
              strokeWidth={1.5}
              color={colors.text}
            />
          </div>
        </Pop>
        <div style={{ display: "flex", gap: px(18) }}>
          <Pop cue="stop">
            <Tag color={colors.text} size={28}>
              לא עוצרים כאן
            </Tag>
          </Pop>
          <Pop cue="critical">
            <Tag color={colors.critique} solid size={28}>
              ניתוח ביקורתי
            </Tag>
          </Pop>
          <Pop cue="evidence">
            <Tag color={colors.critique} size={28}>
              האם הראיות מצדיקות את המסקנה?
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
