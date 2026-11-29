import type React from "react";
import { Icon, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Tag } from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

/** Opening: the paper under review, named part by part. */
export const WelcomeScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();

  return (
    <SceneFrame chapter={-1}>
      <div style={{ display: "flex", alignItems: "center", gap: px(60) }}>
        <Icon
          icon="document"
          size={px(230)}
          strokeWidth={1.1}
          color={colors.central}
          draw
          delay={cues.frame("paper")}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: px(16) }}>
          <Pop cue="hello">
            <Note size={32}>ברוכים הבאים לסקירה האקדמית</Note>
          </Pop>
          <Pop cue="authors">
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(98),
                fontWeight: 800,
                lineHeight: 1.05,
              }}
            >
              מורי וקוואן
            </div>
          </Pop>
          <div style={{ display: "flex", alignItems: "center", gap: px(20) }}>
            <Pop cue="year" from="scale" ease="springBouncy">
              <Tag color={colors.verbal} solid size={38} ltr>
                2004
              </Tag>
            </Pop>
            <Pop cue="topic">
              <div
                style={{
                  fontFamily: headingFont,
                  fontSize: px(56),
                  fontWeight: 600,
                  color: colors.visual,
                }}
              >
                זיכרון עבודה
              </div>
            </Pop>
            <Pop cue="level">
              <Tag color={colors.muted} size={24}>
                ברמת תואר שני
              </Tag>
            </Pop>
          </div>
          <Pop cue="topic" seconds={1}>
            <div dir="ltr" style={{ textAlign: "right", marginTop: px(6) }}>
              <div
                style={{
                  fontFamily: headingFont,
                  fontSize: px(28),
                  fontWeight: 600,
                  color: colors.text,
                }}
              >
                {paper.title}
              </div>
              <Note size={22}>{paper.subtitle}</Note>
              <Note size={19} style={{ marginTop: px(4), opacity: 0.8 }}>
                {paper.journal}
              </Note>
            </div>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
