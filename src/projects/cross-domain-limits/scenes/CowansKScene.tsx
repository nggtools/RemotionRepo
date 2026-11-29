import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Tag,
  useStagger,
} from "../kit";
import { colors, headingFont } from "../theme";

/**
 * Cowan's K applied to the experiment itself: the seven-digit load cost
 * 0.8 of one square.
 */
export const CowansKScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const result = cues.at("result", { seconds: 0.5, ease: "springBouncy" });
  const lost = cues.at("less", { seconds: 1, ease: "inOut" });
  const size = 86;

  return (
    <SceneFrame chapter={3}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: px(60),
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: px(22),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: px(18) }}>
            <Pop cue="k" from="scale" ease="springBouncy">
              <Tag color={colors.central} solid size={40} ltr>
                Cowan's K
              </Tag>
            </Pop>
            <Pop cue="items">
              <Note size={28} color={colors.text}>
                כמה פריטים נשמרו בזיכרון החזותי
              </Note>
            </Pop>
          </div>
          <div
            dir="ltr"
            style={{ display: "flex", gap: px(16), alignSelf: "flex-end" }}
          >
            {[0, 1, 2, 3].map((index) => {
              const last = index === 3;
              return (
                <div
                  key={index}
                  style={{
                    position: "relative",
                    width: px(size),
                    height: px(size),
                  }}
                >
                  {last ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: px(size * 0.16),
                        outline: `${px(3)}px dashed ${colors.critique}`,
                        opacity: lost,
                      }}
                    />
                  ) : null}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      overflow: "hidden",
                      // The last square keeps only a fifth of itself.
                      clipPath: last ? `inset(${lost * 80}% 0 0 0)` : undefined,
                    }}
                  >
                    <Square
                      index={index}
                      size={size}
                      shown={stagger("items", index, 0.1)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(10),
              opacity: cues.at("apply"),
            }}
          >
            <Note size={24}>העומס:</Note>
            {SEVEN_DIGITS.map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={40}
                shown={stagger("apply", index, 0.08)}
              />
            ))}
          </div>
        </div>
        <div
          style={{
            width: px(430),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(6),
          }}
        >
          <Pop cue="price">
            <Note size={28}>המחיר שהזיכרון החזותי שילם</Note>
          </Pop>
          <div
            dir="ltr"
            style={{
              fontFamily: headingFont,
              fontSize: px(210),
              fontWeight: 800,
              lineHeight: 1,
              color: colors.critique,
              opacity: Math.min(1, result * 2),
              scale: mix(0.5, 1, result),
            }}
          >
            0.8
          </div>
          <Pop cue="less">
            <Tag color={colors.critique} size={30}>
              פחות מריבוע חזותי אחד
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
