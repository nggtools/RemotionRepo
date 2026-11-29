import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import {
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Stamp,
  Tag,
  useStagger,
} from "../kit";
import { colors, headingFont } from "../theme";

/**
 * Two digits fit in the local store and never reach the shared pool. Seven
 * digits overflow into it.
 */
export const FlawScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const seven = cues.at("seven", { seconds: 0.5 });
  const poolActive = cues.at("seven", { seconds: 1.6, ease: "inOut" });

  return (
    <SceneFrame chapter={0}>
      <div style={{ display: "flex", alignItems: "center", gap: px(60) }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: px(14),
          }}
        >
          <div style={{ position: "relative" }}>
            <div
              style={{
                width: px(430),
                height: px(150),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: px(10),
                borderRadius: px(22),
                outline: `${px(4)}px solid ${colors.verbal}`,
                backgroundColor: `color-mix(in srgb, ${colors.verbal} ${mix(6, 22, seven)}%, transparent)`,
              }}
            >
              {SEVEN_DIGITS.slice(0, 5).map((digit, index) => (
                <Digit
                  key={digit}
                  value={digit}
                  size={54}
                  shown={
                    index < 2
                      ? stagger("two", index, 0.25)
                      : stagger("seven", index - 2, 0.12)
                  }
                />
              ))}
            </div>
            <Pop
              cue="local"
              style={{
                position: "absolute",
                top: -px(24),
                insetInlineStart: px(18),
                opacity: 1 - seven,
              }}
            >
              <Tag color={colors.verbal} solid size={22}>
                נשאר מקום
              </Tag>
            </Pop>
          </div>
          <Note
            size={30}
            color={colors.verbal}
            style={{ fontFamily: headingFont }}
          >
            קיבולת מקומית
          </Note>
          <div
            style={{
              width: px(6),
              height: px(40),
              backgroundColor: colors.verbal,
              scale: `1 ${poolActive}`,
              transformOrigin: "center top",
            }}
          />
          <div
            style={{
              width: px(430),
              height: px(110),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: px(10),
              borderRadius: px(22),
              outline: `${px(4)}px solid ${colors.central}`,
              backgroundColor: `color-mix(in srgb, ${colors.central} ${mix(5, 30, poolActive)}%, transparent)`,
              opacity: mix(
                0.25,
                1,
                Math.max(cues.at("central") * 0.5, poolActive),
              ),
            }}
          >
            {SEVEN_DIGITS.slice(5).map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={54}
                shown={stagger("seven", index + 4, 0.14)}
              />
            ))}
            <Note
              size={25}
              color={colors.central}
              style={{ fontFamily: headingFont, marginInlineStart: px(10) }}
            >
              המאגר המרכזי המשותף
            </Note>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: px(16),
            width: px(520),
          }}
        >
          <Pop cue="two">
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(46),
                fontWeight: 700,
              }}
            >
              עומס של <span style={{ color: colors.verbal }}>2 ספרות</span> בלבד
            </div>
          </Pop>
          <Pop cue="two" seconds={1}>
            <Note size={22}>
              כך אצל לאק ופוגל <span dir="ltr">(1997)</span>
            </Note>
          </Pop>
          <Stamp amount={cues.at("flaw", { seconds: 0.35 })}>
            פגם מתודולוגי
          </Stamp>
          <Pop cue="bh">
            <Tag color={colors.muted} size={26}>
              בדלי והיץ' (1974): כשש ספרות עד שנוצרת הפרעה
            </Tag>
          </Pop>
          <Pop cue="seven">
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(46),
                fontWeight: 700,
              }}
            >
              צריך לפחות{" "}
              <span style={{ color: colors.verbal }}>
                <span dir="ltr">6–7</span> ספרות
              </span>
            </div>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
