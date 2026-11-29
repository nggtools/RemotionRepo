import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Core, Note, Pop, SceneFrame, Strike, Tag } from "../kit";
import { colors, headingFont } from "../theme";

const TRIALS = Array.from({ length: 10 }, (_, index) => index);
const ERRORS = new Set([2, 5, 8]);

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

  const row = (label: string, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: px(18) }}>
      <div
        style={{
          width: px(110),
          fontFamily: headingFont,
          fontSize: px(30),
          fontWeight: 700,
          color,
        }}
      >
        {label}
      </div>
      <div dir="ltr" style={{ display: "flex", gap: px(14) }}>
        {TRIALS.map((trial) => {
          const error = ERRORS.has(trial);
          return (
            <div
              key={trial}
              style={{
                width: px(40),
                height: px(40),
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
    </div>
  );

  return (
    <SceneFrame chapter={2}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: px(50),
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: px(16),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
            <Pop cue="covary">
              <Tag color={colors.central} solid size={34}>
                קו-וריאציה
              </Tag>
            </Pop>
            <Pop cue="covary" seconds={0.9}>
              <Note size={28} color={colors.text}>
                השתנות משותפת
              </Note>
            </Pop>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: px(18),
              padding: `${px(20)}px 0`,
              opacity: cues.at("covary", { seconds: 1 }),
              translate: `0px ${pull * px(34)}px`,
            }}
          >
            {row("מילולי", colors.verbal)}
            {row("חזותי", colors.visual)}
            <Note
              size={24}
              style={{ opacity: together, marginInlineStart: px(128) }}
            >
              הטעויות בשתי המטלות מופיעות באותם ניסיונות
            </Note>
          </div>
        </div>
        <div
          style={{
            width: px(360),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(20),
          }}
        >
          <Pop
            cue="tradeoff"
            style={{ position: "relative", padding: `${px(8)}px ${px(20)}px` }}
          >
            <Tag color={colors.muted} size={28}>
              <span dir="ltr">trade-off</span> פשוט
            </Tag>
            <Strike amount={cues.at("no", { seconds: 0.45 })} />
          </Pop>
          <Pop cue="gun" from="scale" ease="springBouncy">
            <Tag color={colors.verbal} solid size={28}>
              האקדח המעשן
            </Tag>
          </Pop>
          <Core
            label="משאב מרכזי משותף"
            size={170}
            shown={shared}
            style={{
              translate: `0px ${pull * px(34)}px`,
              opacity: Math.min(1, shared * 1.5) * mix(1, 0.55, pull),
            }}
          />
        </div>
      </div>
    </SceneFrame>
  );
};
