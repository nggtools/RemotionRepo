import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Digit, Note, Pop, SceneFrame, Source, Square, Tag } from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

const SquareArray: React.FC<{ readonly test?: boolean }> = ({
  test = false,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: px(9) }}
    >
      {[0, 1, 2, 3].map((index) => {
        const probed = test && index === 1;
        return (
          <Square
            key={index}
            // In the test array the probed square has changed colour.
            index={probed ? 4 : index}
            size={36}
            style={
              probed
                ? {
                    outline: `${px(3.5)}px solid ${colors.text}`,
                    outlineOffset: px(5),
                    borderRadius: px(6),
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
};

const Step: React.FC<{
  readonly shown: number;
  readonly caption: string;
  readonly time?: string;
  readonly children?: React.ReactNode;
}> = ({ shown, caption, time, children }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: px(10),
        opacity: Math.min(1, shown * 1.5),
        translate: `0px ${(1 - shown) * px(22)}px`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: px(132),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: px(6),
          borderRadius: px(16),
          backgroundColor: colors.surface,
          outline: `${px(2.5)}px solid ${colors.border}`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          fontFamily: headingFont,
          fontSize: px(22),
          fontWeight: 600,
          textAlign: "center",
          lineHeight: 1.2,
        }}
      >
        {caption}
      </div>
      {time ? (
        <Tag color={colors.muted} size={18}>
          {time}
        </Tag>
      ) : null}
    </div>
  );
};

/**
 * One trial, as the paper describes it: digits are heard and recited aloud
 * throughout; a sample array, a blank interval and a test array with one
 * square circled; then the digits are typed from memory.
 */
export const DualTaskScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const reciting = cues.at("hold", { seconds: 1.4, ease: "inOut" });

  return (
    <SceneFrame chapter={1}>
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: px(16),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
          <Pop cue="dual">
            <Tag color={colors.central} solid size={30}>
              מטלה כפולה
            </Tag>
          </Pop>
          <Pop cue="dual" seconds={0.9}>
            <Tag color={colors.central} size={24} ltr>
              Dual Task
            </Tag>
          </Pop>
          <Pop cue="compete">
            <Note size={26}>שתי המערכות מתחרות באותו זמן</Note>
          </Pop>
          <Pop
            cue="compete"
            seconds={1.2}
            style={{ marginInlineStart: "auto" }}
          >
            <Note size={22}>
              <span dir="ltr">{paper.participants}</span> משתתפים · מערכים של{" "}
              <span dir="ltr">4, 6</span> או <span dir="ltr">8</span> ריבועים
            </Note>
          </Pop>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", gap: px(14) }}>
          <Step shown={cues.at("digits")} caption="שומעים ספרות">
            {[3, 8, 1].map((digit) => (
              <Digit key={digit} value={digit} size={34} />
            ))}
            <Note size={26} color={colors.verbal}>
              …
            </Note>
          </Step>
          <Step
            shown={cues.at("visual")}
            caption="מערך ראשון"
            time={`${paper.sampleArrayMs} מ״ש`}
          >
            <SquareArray />
          </Step>
          <Step
            shown={cues.at("change", { seconds: 0.4 })}
            caption="מסך ריק"
            time={`${paper.retentionMs} מ״ש`}
          />
          <Step
            shown={cues.at("squares")}
            caption="מערך מבחן: אותו דבר או שונה?"
          >
            <SquareArray test />
          </Step>
          <Step
            shown={cues.at("squares", { seconds: 1.6 })}
            caption="מקלידים את הספרות"
          >
            <Note
              size={34}
              color={colors.verbal}
              style={{ fontFamily: headingFont }}
            >
              <span dir="ltr">3 8 1 …</span>
            </Note>
          </Step>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: px(14) }}>
          <div style={{ flex: 1, opacity: 0 }} />
          <div
            style={{
              flex: 3.1,
              height: px(40),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: px(20),
              backgroundColor: colors.verbal,
              color: colors.background,
              fontFamily: headingFont,
              fontSize: px(22),
              fontWeight: 700,
              scale: `${reciting} 1`,
              transformOrigin: "right center",
              opacity: mix(0, 1, Math.min(1, reciting * 3)),
            }}
          >
            מחזיקים בראש: חוזרים על הספרות בקול רם
          </div>
          <div
            style={{ flex: 1, display: "flex", justifyContent: "flex-start" }}
          >
            <Source page="298" style={{ opacity: cues.at("squares") * 0.85 }} />
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
