import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Note, SceneFrame } from "../kit";
import { colors, headingFont } from "../theme";

const CARDS = [
  {
    cue: "first",
    title: "הטיעון של קוואן",
    lines: ["נגד תיאוריית התחומים הספציפיים", "למה 2 ספרות הן עומס חלש מדי"],
    color: colors.central,
  },
  {
    cue: "second",
    title: "הקו-וריאציה",
    lines: ["הקריסה רק כשטעו ב-7 הספרות", "תמיכה ברעיון המשאב המשותף"],
    color: colors.visual,
  },
  {
    cue: "third",
    title: "בעיית ה-0.8",
    lines: ["אובדן קטן מערער את האחסון המשותף", "הסבר צוואר הבקבוק הקשבי"],
    color: colors.critique,
  },
] as const;

/** The assignment as three paragraphs; the third is where to shine. */
export const SummaryScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const shine = cues.at("shine", { seconds: 0.5, ease: "springBouncy" });

  return (
    <SceneFrame chapter={4}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "stretch",
          gap: px(26),
        }}
      >
        {CARDS.map((card, index) => {
          const shown = cues.at(card.cue, { seconds: 0.6 });
          const placeholder = cues.at("three", { seconds: 0.5 });
          const emphasised = index === 2 ? shine : 0;
          return (
            <div
              key={card.cue}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: px(14),
                padding: px(28),
                borderRadius: px(26),
                backgroundColor: `color-mix(in srgb, ${card.color} ${shown * 12}%, ${colors.surface})`,
                outline: `${px(mix(2, 5, Math.max(shown * 0.4, emphasised)))}px solid color-mix(in srgb, ${card.color} ${shown * 100}%, ${colors.border})`,
                opacity: Math.max(placeholder * 0.5, shown),
                scale: mix(1, 1.04, emphasised),
              }}
            >
              <div
                dir="ltr"
                style={{
                  width: px(64),
                  height: px(64),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  backgroundColor: card.color,
                  color: colors.background,
                  fontFamily: headingFont,
                  fontSize: px(38),
                  fontWeight: 800,
                }}
              >
                {index + 1}
              </div>
              <div
                style={{
                  fontFamily: headingFont,
                  fontSize: px(40),
                  fontWeight: 700,
                  opacity: shown,
                }}
              >
                {card.title}
              </div>
              {card.lines.map((line) => (
                <Note
                  key={line}
                  size={26}
                  color={colors.text}
                  style={{ opacity: shown * 0.85 }}
                >
                  {line}
                </Note>
              ))}
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};
