import type React from "react";
import { Icon, mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Tag,
  Tank,
  useStagger,
} from "../kit";
import { colors } from "../theme";

/**
 * The dominant view: two independent systems. Loading the verbal tank
 * leaves the visual tank untouched.
 */
export const ParadigmScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();

  return (
    <SceneFrame chapter={0}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: px(16),
        }}
      >
        <Pop cue="authors">
          <Tag color={colors.muted} size={28}>
            לאק ופוגל <span dir="ltr">(1997)</span>
          </Tag>
        </Pop>
        <div style={{ display: "flex", alignItems: "flex-start", gap: px(40) }}>
          <Tank
            label="זיכרון עבודה מילולי"
            color={colors.verbal}
            height={210}
            shown={cues.at("verbal")}
            level={mix(
              0.08,
              0.95,
              cues.at("load", { seconds: 1.4, ease: "inOut" }),
            )}
          >
            {SEVEN_DIGITS.map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={42}
                shown={stagger("load", index, 0.15)}
              />
            ))}
          </Tank>
          <div
            style={{
              width: px(16),
              height: px(210),
              borderRadius: px(8),
              backgroundColor: colors.text,
              scale: `1 ${cues.at("wall")}`,
              transformOrigin: "center bottom",
            }}
          />
          <div style={{ position: "relative" }}>
            <Tank
              label="זיכרון עבודה חזותי"
              color={colors.visual}
              height={210}
              shown={cues.at("visual")}
              level={0.55}
            >
              {[0, 1, 2, 3].map((index) => (
                <Square key={index} index={index} size={42} />
              ))}
            </Tank>
            <Pop
              cue="load"
              seconds={0.9}
              style={{
                position: "absolute",
                top: -px(22),
                insetInlineEnd: -px(40),
              }}
            >
              <Tag color={colors.visual} solid size={24}>
                <Icon icon="check" size={px(26)} strokeWidth={2.6} />
                לא מושפע
              </Tag>
            </Pop>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(18),
            marginTop: px(4),
          }}
        >
          <Pop cue="name">
            <Tag color={colors.central} solid size={30}>
              תיאוריית התחומים הספציפיים
            </Tag>
          </Pop>
          <Pop cue="english">
            <Tag color={colors.central} size={26} ltr>
              Domain-Specific Theory
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
