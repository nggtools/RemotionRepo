import type React from "react";
import { Icon, mix, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Tag } from "../kit";
import { colors, headingFont } from "../theme";

/**
 * The three conditions compared on two properties. The phone number is the
 * control: spoken aloud like the hard condition, but with no load.
 */
export const ConditionsScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const isolate = cues.at("isolate", { seconds: 0.6 });

  const rowStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 1.25fr 1fr",
    alignItems: "center",
    gap: px(16),
    padding: `${px(13)}px ${px(22)}px`,
    borderRadius: px(18),
  };
  const name: React.CSSProperties = {
    fontFamily: headingFont,
    fontSize: px(32),
    fontWeight: 700,
  };
  const check = (
    <Icon icon="check" size={px(40)} strokeWidth={2.6} color={colors.text} />
  );

  return (
    <SceneFrame chapter={1}>
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: px(12),
        }}
      >
        <div style={{ ...rowStyle, opacity: cues.at("levels") }}>
          <Note size={24}>תנאי</Note>
          <Note size={24}>דיבור בקול רם</Note>
          <Note
            size={24}
            color={isolate > 0.5 ? colors.central : colors.muted}
            style={{ fontWeight: 700 }}
          >
            עומס על זיכרון העבודה
          </Note>
          <Note size={24}>ניבוי</Note>
        </div>
        <div
          style={{
            ...rowStyle,
            backgroundColor: colors.surface,
            opacity: cues.at("levels"),
          }}
        >
          <div style={name}>
            <span dir="ltr">2</span> ספרות
          </div>
          {check}
          <Note size={30} color={colors.text}>
            נמוך
          </Note>
          <div />
        </div>
        <div
          style={{
            ...rowStyle,
            backgroundColor: colors.surface,
            outline: `${px(3)}px solid color-mix(in srgb, ${colors.critique} ${cues.at("predict") * 100}%, transparent)`,
            opacity: cues.at("levels", { seconds: 1 }),
          }}
        >
          <div style={name}>
            <span dir="ltr">7</span> ספרות אקראיות
          </div>
          {check}
          <Note size={30} color={colors.verbal} style={{ fontWeight: 700 }}>
            גבוה
          </Note>
          <Pop cue="predict" from="scale">
            <Tag color={colors.critique} solid size={24}>
              הביצועים יירדו ↓
            </Tag>
          </Pop>
        </div>
        <div
          style={{
            ...rowStyle,
            backgroundColor: `color-mix(in srgb, ${colors.visual} 14%, transparent)`,
            outline: `${px(3)}px solid ${colors.visual}`,
            opacity: cues.at("phone"),
            translate: `0px ${(1 - cues.at("phone")) * px(24)}px`,
          }}
        >
          <div>
            <div style={name}>מספר הטלפון האישי</div>
            <Pop cue="control" seconds={0.3}>
              <Note size={22} color={colors.visual}>
                תנאי הביקורת
              </Note>
            </Pop>
          </div>
          <div
            style={{
              opacity: cues.at("seven"),
              display: "flex",
              alignItems: "center",
              gap: px(10),
            }}
          >
            {check}
            <Note size={24} color={colors.text}>
              <span dir="ltr">7</span> ספרות
            </Note>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: px(6) }}>
            <Pop cue="noload">
              <Note size={30} color={colors.visual} style={{ fontWeight: 700 }}>
                ללא עומס
              </Note>
            </Pop>
            <Pop cue="ltm">
              <Note size={22}>שמור בזיכרון לטווח ארוך</Note>
            </Pop>
          </div>
          <Pop cue="notphone" from="scale">
            <Tag color={colors.visual} size={24}>
              ללא ירידה
            </Tag>
          </Pop>
        </div>
        <div
          style={{
            alignSelf: "center",
            marginTop: px(6),
            opacity: isolate * mix(1, 0, cues.at("predict")),
          }}
        >
          <Tag color={colors.central} size={26}>
            כך מבודדים את העומס הקוגניטיבי מעצם הדיבור
          </Tag>
        </div>
      </div>
    </SceneFrame>
  );
};
