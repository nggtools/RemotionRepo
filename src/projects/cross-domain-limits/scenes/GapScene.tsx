import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Strike,
  Tag,
  useStagger,
} from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

/**
 * Expected against actual. In a narrow shared store seven digits should
 * have pushed most squares out; in fact nearly all of them stayed.
 */
export const GapScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const push = cues.at("push", { seconds: 1.1, ease: "inOut" });
  const fit = cues.at("fit", { seconds: 0.6 });
  const broken = cues.at("breaks", { seconds: 0.5 });

  const panel: React.CSSProperties = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: px(14),
  };
  const store: React.CSSProperties = {
    width: "100%",
    minHeight: px(150),
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: px(10),
    padding: px(16),
    borderRadius: px(22),
    outline: `${px(4)}px solid ${colors.central}`,
    backgroundColor: `color-mix(in srgb, ${colors.central} 10%, transparent)`,
  };
  const heading: React.CSSProperties = {
    fontFamily: headingFont,
    fontSize: px(36),
    fontWeight: 700,
  };

  return (
    <SceneFrame chapter={3}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "flex-start",
          gap: px(50),
        }}
      >
        <div
          style={{ ...panel, position: "relative", opacity: cues.at("gap") }}
        >
          <div style={{ ...heading, color: colors.muted }}>הציפייה</div>
          <Pop cue="shared" seconds={0.3}>
            <Note size={24}>מאגר אחסון משותף וצר</Note>
          </Pop>
          <div style={{ ...store, opacity: mix(1, 0.5, broken) }}>
            {SEVEN_DIGITS.map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={46}
                shown={stagger("push", index, 0.1)}
              />
            ))}
          </div>
          <div
            dir="ltr"
            style={{ display: "flex", gap: px(12), height: px(60) }}
          >
            {[0, 1, 2, 3].map((index) => (
              <Square
                key={index}
                index={index}
                size={46}
                style={{
                  opacity: mix(1, 0.3, push),
                  translate: `0px ${push * px(22)}px`,
                  rotate: `${push * (index % 2 === 0 ? 14 : -11)}deg`,
                }}
              />
            ))}
          </div>
          <Pop cue="expected">
            <Tag color={colors.critique} size={22}>
              {`אובדן צפוי: בין ${paper.sevenDigitChunks} ל-7 ריבועים`}
            </Tag>
          </Pop>
          <Pop cue="room" seconds={0.4}>
            <Note size={18}>
              ריבוע לכל ספרה, או חצי ריבוע אם <span dir="ltr">7</span> ספרות הן
              כ-
              <span dir="ltr">{paper.sevenDigitChunks}</span> יחידות
            </Note>
          </Pop>
          <Strike amount={broken} />
        </div>
        <div
          style={{
            ...panel,
            opacity: fit,
            translate: `0px ${(1 - fit) * px(24)}px`,
          }}
        >
          <div style={{ ...heading, color: colors.visual }}>בפועל</div>
          <Note size={24}>מה שנמדד, כשהספרות נזכרו נכון</Note>
          <div style={{ ...store, outlineColor: colors.visual }}>
            {SEVEN_DIGITS.map((digit) => (
              <Digit key={digit} value={digit} size={46} />
            ))}
            <div
              dir="ltr"
              style={{
                display: "flex",
                gap: px(10),
                width: "100%",
                justifyContent: "center",
              }}
            >
              {[0, 1, 2, 3, 4].map((index) => (
                <div
                  key={index}
                  style={{
                    clipPath: index === 4 ? "inset(80% 0 0 0)" : undefined,
                  }}
                >
                  <Square index={index} size={46} />
                </div>
              ))}
            </div>
          </div>
          <Tag color={colors.visual} solid size={26}>
            אבדו רק <span dir="ltr">{paper.costRange}</span> ריבועים
          </Tag>
        </div>
      </div>
    </SceneFrame>
  );
};
