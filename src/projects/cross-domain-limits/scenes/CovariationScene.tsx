import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Core, Note, Pop, SceneFrame, Source, Strike, Tag } from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

const TRIALS = Array.from({ length: 10 }, (_, index) => index);
const ERRORS = new Set([2, 5, 8]);

const Pair: React.FC<{
  readonly caption: string;
  readonly whenRight: number;
  readonly whenWrong: number;
  readonly rightLabel: string;
  readonly wrongLabel: string;
  readonly color: string;
}> = ({ caption, whenRight, whenWrong, rightLabel, wrongLabel, color }) => {
  const { px } = useLayout();
  const number: React.CSSProperties = {
    fontFamily: headingFont,
    fontSize: px(40),
    fontWeight: 800,
    lineHeight: 1,
  };
  return (
    <div
      style={{
        flex: 1,
        padding: `${px(12)}px ${px(18)}px`,
        borderRadius: px(16),
        backgroundColor: colors.surface,
      }}
    >
      <Note size={20} color={colors.text}>
        {caption}
      </Note>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: px(22),
          marginTop: px(6),
        }}
      >
        <div>
          <div dir="ltr" style={{ ...number, color }}>
            {whenRight}%
          </div>
          <Note size={18}>{rightLabel}</Note>
        </div>
        <div>
          <div dir="ltr" style={{ ...number, color: colors.critique }}>
            {whenWrong}%
          </div>
          <Note size={18}>{wrongLabel}</Note>
        </div>
      </div>
    </div>
  );
};

/**
 * Covariation: errors in the two tasks fall on the same trials. It is not
 * a trade-off. The shared resource fails and takes both down.
 */
export const CovariationScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const together = cues.at("together", { seconds: 0.7 });
  const pull = cues.at("pull", { seconds: 1, ease: "inOut" });
  const shared = cues.at("shared", { ease: "springBouncy" });
  const stats = cues.at("errors", { seconds: 0.6 });

  const row = (label: string, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: px(18) }}>
      <div
        style={{
          width: px(100),
          fontFamily: headingFont,
          fontSize: px(28),
          fontWeight: 700,
          color,
        }}
      >
        {label}
      </div>
      <div dir="ltr" style={{ display: "flex", gap: px(12) }}>
        {TRIALS.map((trial) => {
          const error = ERRORS.has(trial);
          return (
            <div
              key={trial}
              style={{
                width: px(34),
                height: px(34),
                borderRadius: "50%",
                backgroundColor: error
                  ? `color-mix(in srgb, ${colors.critique} ${together * 100}%, ${color})`
                  : color,
                opacity: error ? 1 : mix(1, 0.4, together),
                scale: error ? mix(1, 1.25, together) : 1,
              }}
            />
          );
        })}
      </div>
      <Note size={18} style={{ opacity: together }}>
        ניסיונות (המחשה)
      </Note>
    </div>
  );

  return (
    <SceneFrame chapter={2}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: px(40),
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: px(12),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
            <Pop cue="covary">
              <Tag color={colors.central} solid size={32}>
                קו-וריאציה
              </Tag>
            </Pop>
            <Pop cue="covary" seconds={0.9}>
              <Note size={26} color={colors.text}>
                השתנות משותפת
              </Note>
            </Pop>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: px(12),
              opacity: cues.at("covary", { seconds: 1 }),
              translate: `0px ${pull * px(20)}px`,
            }}
          >
            {row("מילולי", colors.verbal)}
            {row("חזותי", colors.visual)}
          </div>
          <div
            style={{
              display: "flex",
              gap: px(14),
              opacity: stats,
              translate: `0px ${(1 - stats) * px(20) + pull * px(20)}px`,
            }}
          >
            <Pair
              caption="דיוק במטלה החזותית"
              whenRight={paper.covariation.visualWhenDigitsCorrect}
              whenWrong={paper.covariation.visualWhenDigitsWrong}
              rightLabel="כשהספרות נזכרו נכון"
              wrongLabel="כשטעו בספרות"
              color={colors.visual}
            />
            <Pair
              caption="זכירה נכונה של 7 הספרות"
              whenRight={paper.covariation.digitsWhenVisualCorrect}
              whenWrong={paper.covariation.digitsWhenVisualWrong}
              rightLabel="כשהתשובה החזותית נכונה"
              wrongLabel="כשהיא שגויה"
              color={colors.verbal}
            />
          </div>
          <Source
            page="299"
            style={{ opacity: stats * 0.85, alignSelf: "flex-end" }}
          />
        </div>
        <div
          style={{
            width: px(320),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(18),
          }}
        >
          <Pop
            cue="tradeoff"
            style={{ position: "relative", padding: `${px(8)}px ${px(20)}px` }}
          >
            <Tag color={colors.muted} size={26}>
              <span dir="ltr">trade-off</span> פשוט
            </Tag>
            <Strike amount={cues.at("no", { seconds: 0.45 })} />
          </Pop>
          <Pop cue="gun" from="scale" ease="springBouncy">
            <Tag color={colors.verbal} solid size={26}>
              האקדח המעשן
            </Tag>
          </Pop>
          <Core
            label="משאב מרכזי משותף"
            size={160}
            shown={shared}
            style={{
              translate: `0px ${pull * px(20)}px`,
              opacity: Math.min(1, shared * 1.5) * mix(1, 0.55, pull),
            }}
          />
        </div>
      </div>
    </SceneFrame>
  );
};
