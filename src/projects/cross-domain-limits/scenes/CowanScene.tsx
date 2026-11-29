import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { mix, useCues, useLayout } from "../../../lib";
import { Core, Digit, Pop, SceneFrame, Square, Tag, Tank } from "../kit";
import { colors } from "../theme";

/**
 * Cowan's suspicion: the wall gives way and a shared central resource
 * appears, which both stores pull on.
 */
export const CowanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const cues = useCues();
  const crack = cues.at("doubt", { seconds: 0.4 });
  const gone = cues.at("limit", { seconds: 0.8 });
  const compete = cues.at("compete", { seconds: 0.6 });
  // A slow tug of war once both stores are tied to the core.
  const tug =
    Math.sin(((frame - cues.frame("compete")) / fps) * 5) * px(7) * compete;

  return (
    <SceneFrame chapter={0}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: px(18),
        }}
      >
        <Pop cue="cowan">
          <Tag color={colors.central} solid size={30}>
            נלסון קוואן
          </Tag>
        </Pop>
        <div style={{ display: "flex", alignItems: "center", gap: px(10) }}>
          <Tank
            label="מילולי"
            color={colors.verbal}
            width={250}
            height={200}
            level={0.6}
            style={{ translate: `${-tug}px 0px` }}
          >
            {[3, 8, 1, 6].map((digit) => (
              <Digit key={digit} value={digit} size={42} />
            ))}
          </Tank>
          <div
            style={{
              height: px(6),
              width: px(70),
              backgroundColor: colors.verbal,
              scale: `${compete} 1`,
              transformOrigin: "right center",
              marginBottom: px(46),
            }}
          />
          <div
            style={{
              position: "relative",
              width: px(190),
              height: px(200),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: px(46),
            }}
          >
            <div
              style={{
                position: "absolute",
                width: px(16),
                height: "100%",
                borderRadius: px(8),
                backgroundColor: colors.text,
                rotate: `${crack * 9}deg`,
                opacity: (1 - 0.4 * crack) * (1 - gone),
              }}
            />
            <Core
              label="משאב קשבי מוגבל"
              size={176}
              shown={cues.at("resource", { ease: "springBouncy" })}
              style={{ translate: `${-tug * 0.6}px 0px` }}
            />
          </div>
          <div
            style={{
              height: px(6),
              width: px(70),
              backgroundColor: colors.visual,
              scale: `${compete} 1`,
              transformOrigin: "left center",
              marginBottom: px(46),
            }}
          />
          <Tank
            label="חזותי"
            color={colors.visual}
            width={250}
            height={200}
            level={0.6}
            style={{ translate: `${-tug}px 0px` }}
          >
            {[0, 1, 2, 3].map((index) => (
              <Square key={index} index={index} size={42} />
            ))}
          </Tank>
        </div>
        <div
          style={{
            display: "flex",
            gap: px(18),
            opacity: mix(0, 1, cues.at("manager")),
          }}
        >
          <Tag color={colors.central} size={28}>
            מעין מנהל מרכזי
          </Tag>
          <Pop cue="compete">
            <Tag color={colors.text} size={28}>
              שני התחומים נאבקים עליו
            </Tag>
          </Pop>
        </div>
      </div>
    </SceneFrame>
  );
};
