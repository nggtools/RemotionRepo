import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { mix, useCues, useLayout } from "../../../lib";
import { Core, Digit, Pop, SceneFrame, Square, Tank } from "../kit";
import { colors, headingFont } from "../theme";

/** The opening question again, now with the core between the two stores. */
export const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const cues = useCues();
  const fight = cues.at("fight", { seconds: 0.6 });
  const luck = cues.at("luck", { seconds: 0.6 });
  const tug = Math.sin((frame / fps) * 5) * px(7) * fight * (1 - luck);

  return (
    <SceneFrame chapter={4}>
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: px(30),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(30),
            opacity: mix(1, 0.22, luck),
          }}
        >
          <Tank
            label="מילולי"
            color={colors.verbal}
            width={240}
            height={190}
            level={0.6}
            style={{ translate: `${-tug}px 0px` }}
          >
            {[3, 8, 1, 6].map((digit) => (
              <Digit key={digit} value={digit} size={40} />
            ))}
          </Tank>
          <div
            style={{
              position: "relative",
              width: px(170),
              height: px(190),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: px(46),
            }}
          >
            <Core
              size={150}
              shown={fight}
              style={{ translate: `${-tug * 0.6}px 0px` }}
            />
            <div
              style={{
                position: "absolute",
                fontFamily: headingFont,
                fontSize: px(120),
                fontWeight: 800,
                color: colors.background,
                opacity: cues.at("smart"),
                scale: mix(0.5, 1, cues.at("smart", { ease: "springBouncy" })),
              }}
            >
              ?
            </div>
          </div>
          <Tank
            label="חזותי"
            color={colors.visual}
            width={240}
            height={190}
            level={0.6}
            style={{ translate: `${-tug}px 0px` }}
          >
            {[0, 1, 2, 3].map((index) => (
              <Square key={index} index={index} size={40} />
            ))}
          </Tank>
        </div>
        <Pop
          cue="luck"
          from="scale"
          ease="springBouncy"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: headingFont,
              fontSize: px(96),
              fontWeight: 800,
            }}
          >
            בהצלחה במטלה!
          </div>
        </Pop>
      </div>
    </SceneFrame>
  );
};
