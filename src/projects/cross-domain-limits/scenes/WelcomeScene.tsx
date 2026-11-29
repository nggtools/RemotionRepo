import type React from "react";
import { Icon, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Tag } from "../kit";
import { colors, headingFont } from "../theme";

/** Opening: the paper under review, named part by part. */
export const WelcomeScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={-1}>
      <div style={{ display: "flex", alignItems: "center", gap: px(70) }}>
        <Icon
          icon="document"
          size={px(250)}
          strokeWidth={1.1}
          color={colors.central}
          draw
          delay={cues.frame("paper")}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: px(22) }}>
          <Pop cue="hello">
            <Note size={34}>ברוכים הבאים לסקירה האקדמית</Note>
          </Pop>
          <Pop cue="authors">
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(104),
                fontWeight: 800,
                lineHeight: 1.05,
              }}
            >
              מורי וקוואן
            </div>
          </Pop>
          <div style={{ display: "flex", alignItems: "center", gap: px(20) }}>
            <Pop cue="year" from="scale" ease="springBouncy">
              <Tag color={colors.verbal} solid size={40} ltr>
                2004
              </Tag>
            </Pop>
            <Pop cue="topic">
              <div
                style={{
                  fontFamily: headingFont,
                  fontSize: px(60),
                  fontWeight: 600,
                  color: colors.visual,
                }}
              >
                זיכרון עבודה
              </div>
            </Pop>
          </div>
          <Pop cue="level">
            <Tag color={colors.muted} size={26}>
              ברמת תואר שני
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
