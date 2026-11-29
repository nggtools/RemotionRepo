import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Note, Pop, SceneFrame, Source, Tag } from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

// The task has two answers, so 50% is guessing. The axis starts there.
const FLOOR = 50;
const share = (percent: number) => (percent - FLOOR) / (100 - FLOOR);

/**
 * Accuracy on the visual task by condition, as reported in the paper.
 * Three conditions sit at about 91%; seven digits recalled correctly cost
 * a little; seven digits recalled wrongly cost a lot.
 */
export const ResultsScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const accuracy = paper.visualAccuracy;
  const collapse = cues.at("collapse", { seconds: 1.1, ease: "inOut" });
  const failed = mix(
    accuracy.sevenDigitsCorrect,
    accuracy.sevenDigitsError,
    collapse,
  );

  const bars = [
    {
      label: "ללא ספרות",
      value: accuracy.noLoad,
      shown: cues.at("baseline"),
      color: colors.muted,
    },
    {
      label: "2 ספרות",
      value: accuracy.twoDigits,
      shown: cues.at("two"),
      color: colors.visual,
    },
    {
      label: "מספר הטלפון",
      value: accuracy.phoneNumber,
      shown: cues.at("phone"),
      color: colors.visual,
    },
    {
      label: "7 ספרות · נזכרו נכון",
      value: accuracy.sevenDigitsCorrect,
      shown: cues.at("bottom"),
      color: colors.verbal,
    },
    {
      label: "7 ספרות · טעות בזכירה",
      value: failed,
      shown: cues.at("bottom", { seconds: 0.9 }),
      color: collapse > 0.3 ? colors.critique : colors.verbal,
    },
  ];
  const plot = px(250);

  return (
    <SceneFrame chapter={2}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "flex-end",
          gap: px(34),
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: px(8),
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: px(16) }}>
            <Note
              size={27}
              color={colors.text}
              style={{ fontFamily: headingFont }}
            >
              אחוז תשובות נכונות במטלה החזותית
            </Note>
            <Source page="299" />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: px(20),
              height: plot,
              borderBottom: `${px(3)}px solid ${colors.border}`,
            }}
          >
            {bars.map((bar) => (
              <div
                key={bar.label}
                style={{
                  flex: 1,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: px(6),
                  opacity: Math.min(1, bar.shown * 1.5),
                }}
              >
                <div
                  dir="ltr"
                  style={{
                    fontFamily: headingFont,
                    fontSize: px(34),
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                    color: bar.color === colors.muted ? colors.text : bar.color,
                  }}
                >
                  {Math.round(bar.value)}%
                </div>
                <div
                  style={{
                    width: "100%",
                    height: (plot - px(50)) * share(bar.value),
                    borderRadius: `${px(12)}px ${px(12)}px 0 0`,
                    backgroundColor: bar.color,
                    scale: `1 ${bar.shown}`,
                    transformOrigin: "center bottom",
                  }}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: px(20) }}>
            {bars.map((bar) => (
              <div
                key={bar.label}
                style={{
                  flex: 1,
                  textAlign: "center",
                  fontFamily: headingFont,
                  fontSize: px(21),
                  fontWeight: 600,
                  lineHeight: 1.2,
                  opacity: bar.shown,
                }}
              >
                {bar.label}
              </div>
            ))}
          </div>
          <Note size={18} style={{ opacity: cues.at("baseline") }}>
            הציר מתחיל ב-<span dir="ltr">50%</span>, רמת הניחוש
          </Note>
        </div>
        <div
          style={{
            width: px(300),
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: px(16),
            paddingBottom: px(70),
          }}
        >
          <Pop cue="phone" seconds={0.8}>
            <Tag color={colors.visual} size={24}>
              כמעט לא נפגע
            </Tag>
          </Pop>
          <Pop cue="collapse" from="scale" ease="springBouncy">
            <Tag color={colors.critique} solid size={32}>
              קריסה
            </Tag>
          </Pop>
          <Pop cue="wrong">
            <Note size={23} color={colors.text}>
              שבע הספרות נזכרו נכון רק ב-
              <span dir="ltr">{paper.digitRecall.sevenDigits}%</span> מהניסיונות
            </Note>
          </Pop>
          <Pop cue="overload">
            <Note size={23}>
              הפגיעה הגדולה: כשהעומס המילולי הכריע את המערכת
            </Note>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
