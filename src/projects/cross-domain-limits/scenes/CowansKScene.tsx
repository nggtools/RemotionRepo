import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Source,
  Square,
  Tag,
  useStagger,
} from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

/**
 * Cowan's k applied to the experiment itself. Without load about five
 * squares are held; with seven digits recalled correctly, 4.2. The cost
 * is 0.8 of one square.
 */
export const CowansKScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const result = cues.at("result", { seconds: 0.5, ease: "springBouncy" });
  const lost = cues.at("less", { seconds: 1, ease: "inOut" });
  const loaded = cues.at("price", { seconds: 0.8 });
  const size = 72;
  const kNow = mix(paper.k.twoDigits, paper.k.sevenDigitsCorrect, lost);

  return (
    <SceneFrame chapter={3}>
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
            <Pop cue="k" from="scale" ease="springBouncy">
              <Tag color={colors.central} solid size={36} ltr>
                Cowan's K
              </Tag>
            </Pop>
            <Pop cue="formula">
              <Tag color={colors.central} size={24} ltr>
                k = N × (2p − 1)
              </Tag>
            </Pop>
          </div>
          <Pop cue="items">
            <Note size={25} color={colors.text}>
              כמה פריטים נשמרו בזיכרון החזותי
              <span style={{ color: colors.muted }}>
                {" "}
                · <span dir="ltr">N</span> גודל המערך, <span dir="ltr">p</span>{" "}
                שיעור התשובות הנכונות
              </span>
            </Note>
          </Pop>
          <div style={{ display: "flex", alignItems: "center", gap: px(22) }}>
            <div dir="ltr" style={{ display: "flex", gap: px(12) }}>
              {[0, 1, 2, 3, 4].map((index) => {
                const last = index === 4;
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
                        // The fifth square keeps only a fifth of itself.
                        clipPath: last
                          ? `inset(${lost * 80}% 0 0 0)`
                          : undefined,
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
              dir="ltr"
              style={{
                fontFamily: headingFont,
                fontSize: px(46),
                fontWeight: 800,
                fontVariantNumeric: "tabular-nums",
                color: lost > 0.5 ? colors.critique : colors.visual,
                opacity: cues.at("items", { seconds: 1 }),
              }}
            >
              k = {kNow.toFixed(1)}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(10),
              opacity: cues.at("apply"),
            }}
          >
            <Note size={22}>העומס:</Note>
            {SEVEN_DIGITS.map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={36}
                shown={stagger("apply", index, 0.08)}
              />
            ))}
            <Note size={22} style={{ opacity: loaded }}>
              שנזכרו נכון
            </Note>
          </div>
          <Pop cue="only">
            <Note size={21}>
              כשהזכירה נכשלה:{" "}
              <span dir="ltr">k = {paper.k.sevenDigitsError}</span>, כשני
              ריבועים פחות
            </Note>
          </Pop>
          <Source
            page="300"
            style={{ opacity: cues.at("items") * 0.85, alignSelf: "flex-end" }}
          />
        </div>
        <div
          style={{
            width: px(400),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(6),
          }}
        >
          <Pop cue="price">
            <Note size={26}>המחיר שהזיכרון החזותי שילם</Note>
          </Pop>
          <div
            dir="ltr"
            style={{
              fontFamily: headingFont,
              fontSize: px(200),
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
            <Tag color={colors.critique} size={28}>
              פחות מריבוע חזותי אחד
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
