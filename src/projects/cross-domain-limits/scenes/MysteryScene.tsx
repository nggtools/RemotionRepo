import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Tank,
  useStagger,
} from "../kit";
import { colors, headingFont } from "../theme";

/**
 * The core question. Digits fill the verbal tank; the visual tank first
 * drains with it, then a wall rises and it is restored. Which is true?
 */
export const MysteryScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const collapse = cues.at("collapse", { seconds: 0.9, ease: "inOut" });
  const separate = cues.at("separate", { seconds: 0.8 });
  const visualLevel = mix(mix(0.6, 0.06, collapse), 0.6, separate);

  return (
    <SceneFrame chapter={-1}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: px(46) }}>
        <Tank
          label="זיכרון מילולי"
          color={colors.verbal}
          level={mix(0.1, 1, cues.at("load", { seconds: 2.2, ease: "inOut" }))}
        >
          {SEVEN_DIGITS.map((digit, index) => (
            <Digit
              key={digit}
              value={digit}
              shown={stagger("load", index, 0.3)}
            />
          ))}
        </Tank>
        <div
          style={{
            width: px(150),
            height: px(280),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: px(14),
              height: "100%",
              borderRadius: px(7),
              backgroundColor: colors.muted,
              scale: `1 ${separate}`,
              transformOrigin: "center bottom",
            }}
          />
          <div
            style={{
              fontFamily: headingFont,
              fontSize: px(190),
              fontWeight: 800,
              color: colors.central,
              opacity: cues.at("question"),
              scale: mix(0.5, 1, cues.at("question", { ease: "springBouncy" })),
            }}
          >
            ?
          </div>
        </div>
        <Tank label="זיכרון חזותי" color={colors.visual} level={visualLevel}>
          {[0, 1, 2, 3].map((index) => (
            <Square
              key={index}
              index={index}
              style={{ opacity: mix(mix(1, 0.12, collapse), 1, separate) }}
            />
          ))}
        </Tank>
      </div>
    </SceneFrame>
  );
};
