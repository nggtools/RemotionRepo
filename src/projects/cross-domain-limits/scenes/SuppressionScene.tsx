import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Icon, mix, useCues, useLayout } from "../../../lib";
import {
  Core,
  Digit,
  Note,
  Pop,
  SceneFrame,
  SEVEN_DIGITS,
  Square,
  Strike,
  Tag,
} from "../kit";
import { paper } from "../paper";
import { colors, headingFont } from "../theme";

/**
 * Stage two: repeating the digits aloud occupies speech, inner speech
 * included, so the squares must be held by central attention.
 */
export const SuppressionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const cues = useCues();
  const stage = cues.at("two", { seconds: 0.4 });
  const aloud = cues.at("aloud", { seconds: 0.5 });
  // The digit being spoken moves along the loop, three digits per second.
  const spoken =
    Math.floor(Math.max(0, frame - cues.frame("aloud")) / (fps / 3)) %
    SEVEN_DIGITS.length;

  return (
    <SceneFrame chapter={1}>
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: px(20),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(16),
            opacity: cues.at("steps"),
          }}
        >
          {[1, 2, 3].map((number) => {
            const active = number === 2;
            return (
              <div
                key={number}
                style={{
                  flex: active ? 2.4 : 1,
                  display: "flex",
                  alignItems: "center",
                  gap: px(16),
                  padding: `${px(14)}px ${px(22)}px`,
                  borderRadius: px(18),
                  outline: `${px(3)}px solid ${active ? colors.verbal : colors.border}`,
                  backgroundColor: active
                    ? `color-mix(in srgb, ${colors.verbal} ${stage * 22}%, transparent)`
                    : "transparent",
                  opacity: active ? 1 : mix(1, 0.45, stage),
                }}
              >
                <div
                  dir="ltr"
                  style={{
                    fontFamily: headingFont,
                    fontSize: px(40),
                    fontWeight: 800,
                    color: active ? colors.verbal : colors.muted,
                  }}
                >
                  {number}
                </div>
                {active ? (
                  <div
                    style={{
                      fontFamily: headingFont,
                      fontSize: px(30),
                      fontWeight: 600,
                      opacity: aloud,
                    }}
                  >
                    חוזרים על הספרות בקול רם, כ-
                    <span dir="ltr">
                      {paper.recitationDigitsPerSecond}
                    </span>{" "}
                    בשנייה
                  </div>
                ) : (
                  <Note size={22}>
                    {number === 1
                      ? "שומעים את הספרות"
                      : "מקלידים אותן מהזיכרון"}
                  </Note>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: px(40) }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: px(16),
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: px(12),
                opacity: aloud,
              }}
            >
              <Icon
                icon="message"
                size={px(56)}
                color={colors.verbal}
                strokeWidth={1.8}
              />
              {SEVEN_DIGITS.map((digit, index) => (
                <Digit
                  key={digit}
                  value={digit}
                  size={44}
                  style={{ opacity: index === spoken ? 1 : 0.35 }}
                />
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: px(16) }}>
              <Pop cue="term">
                <Tag color={colors.verbal} solid size={32}>
                  דיכוי ארטיקולטורי
                </Tag>
              </Pop>
              <Pop cue="english">
                <Tag color={colors.verbal} size={24} ltr>
                  Articulatory Suppression
                </Tag>
              </Pop>
            </div>
            <Pop
              cue="inner"
              style={{ position: "relative", alignSelf: "flex-start" }}
            >
              <div
                style={{
                  padding: `${px(14)}px ${px(26)}px`,
                  borderRadius: px(26),
                  backgroundColor: colors.surface,
                  outline: `${px(2.5)}px dashed ${colors.muted}`,
                  fontFamily: headingFont,
                  fontSize: px(30),
                  color: colors.text,
                  opacity: mix(1, 0.5, cues.at("blocked")),
                }}
              >
                דיבור פנימי: ״הריבוע העליון הוא אדום״
              </div>
              <Strike amount={cues.at("blocked", { seconds: 0.5 })} />
            </Pop>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(18),
              opacity: cues.at("central"),
              translate: `${(1 - cues.at("central")) * px(-30)}px 0px`,
            }}
          >
            <div
              dir="ltr"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: px(8),
              }}
            >
              {[0, 1, 2, 3].map((index) => (
                <Square key={index} index={index} size={38} />
              ))}
            </div>
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(44),
                color: colors.muted,
              }}
            >
              ←
            </div>
            <Core label="קשב מרכזי" size={150} />
          </div>
        </div>
      </div>
    </SceneFrame>
  );
};
