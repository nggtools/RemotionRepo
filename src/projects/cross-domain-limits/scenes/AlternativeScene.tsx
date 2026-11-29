import type React from "react";
import { mix, useCues, useLayout } from "../../../lib";
import { Digit, Note, Pop, SceneFrame, Square, Tag, useStagger } from "../kit";
import { colors, headingFont } from "../theme";

/**
 * The alternative: storage is wide; the limit is a neck of attention at
 * the moment of encoding. Once inside, digits and squares do not compete.
 */
export const AlternativeScene: React.FC = () => {
  const { px } = useLayout();
  const cues = useCues();
  const stagger = useStagger();
  const neck = cues.at("neck", { seconds: 0.5 });
  const busy = cues.at("busy", { seconds: 0.5 });
  const inside = cues.at("inside", { seconds: 0.9, ease: "inOut" });
  const store = cues.at("storage", { seconds: 0.6 });
  const wide = cues.at("big", { seconds: 0.8, ease: "inOut" });

  return (
    <SceneFrame chapter={3}>
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: px(46),
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            dir="ltr"
            style={{
              display: "flex",
              gap: px(10),
              height: px(52),
              opacity: mix(1, 0.25, inside),
            }}
          >
            {[0, 1, 2, 3, 4].map((index) => (
              <Square
                key={index}
                index={index}
                size={42}
                shown={stagger("tiny", index, 0.1)}
              />
            ))}
          </div>
          <div
            style={{
              width: px(96),
              height: px(92),
              marginTop: px(8),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderInline: `${px(5)}px solid color-mix(in srgb, ${colors.critique} ${neck * 100}%, ${colors.central})`,
              backgroundColor: `color-mix(in srgb, ${colors.critique} ${neck * 18}%, transparent)`,
            }}
          >
            <Digit value={3} size={46} shown={busy} />
          </div>
          <div
            style={{
              width: px(mix(300, 560, wide)),
              height: px(150),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: px(12),
              borderRadius: `0 0 ${px(30)}px ${px(30)}px`,
              border: `${px(5)}px solid ${colors.central}`,
              borderTop: "none",
              backgroundColor: `color-mix(in srgb, ${colors.central} 12%, transparent)`,
              opacity: store,
            }}
          >
            {[8, 1, 6].map((digit, index) => (
              <Digit
                key={digit}
                value={digit}
                size={42}
                shown={stagger("inside", index, 0.1)}
              />
            ))}
            {[0, 1, 2, 3, 4].map((index) => (
              <div
                key={index}
                style={{
                  clipPath: index === 4 ? "inset(80% 0 0 0)" : undefined,
                }}
              >
                <Square
                  index={index}
                  size={42}
                  shown={stagger("inside", index + 3, 0.1)}
                />
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: px(11),
          }}
        >
          <Pop cue="alt">
            <div
              style={{
                fontFamily: headingFont,
                fontSize: px(44),
                fontWeight: 700,
              }}
            >
              אולי האחסון בכלל לא הבעיה
            </div>
          </Pop>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: px(10),
            }}
          >
            <Pop cue="big">
              <Tag color={colors.central} size={26}>
                אחסון בלי מגבלת קיבולת משלו
              </Tag>
            </Pop>
            <Pop cue="buffer">
              <Tag color={colors.central} size={22} ltr>
                Episodic Buffer · Baddeley (2000)
              </Tag>
            </Pop>
          </div>
          <Pop cue="neck" from="scale">
            <Tag color={colors.critique} solid size={32}>
              צוואר בקבוק של קשב
            </Tag>
          </Pop>
          <Pop cue="transfer">
            <Note size={24} color={colors.text}>
              המגבלה בהעברת המידע פנימה (<span dir="ltr">transfer</span>)
            </Note>
          </Pop>
          <Pop cue="encoding">
            <Note size={28} color={colors.text}>
              בזמן הקידוד המהיר, לא באחסון
            </Note>
          </Pop>
          <Pop cue="less">
            <Note size={26}>כשהקשב עסוק בספרות, מקודדים קצת פחות</Note>
          </Pop>
          <Pop cue="nocompete">
            <Tag color={colors.visual} size={26}>
              אחרי הקידוד: לא מתחרים על מקום
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
