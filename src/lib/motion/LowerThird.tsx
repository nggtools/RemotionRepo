import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { isRtlText } from "../typography/text";

type LowerThirdProps = {
  /** Main line, usually a name. */
  readonly title: string;
  /** Secondary line, usually a role or caption. */
  readonly subtitle?: string;
  readonly accentColor?: string;
  readonly textColor?: string;
  readonly panelColor?: string;
  readonly style?: React.CSSProperties;
};

const LowerThirdInner: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
  accentColor = "#6C8CFF",
  textColor = "#F5F7FF",
  panelColor = "rgba(7, 11, 26, 0.78)",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { px, safeX, safeY } = useLayout();
  const rtl = isRtlText(title);

  // Enters over the first 0.6s and leaves over the last 0.4s of its own
  // duration, so `durationInFrames` on the instance controls the hold time.
  const enter = progress(frame, { durationInFrames: 0.6 * fps });
  const exit = progress(frame, {
    delay: durationInFrames - 0.4 * fps,
    durationInFrames: 0.4 * fps,
    ease: "in",
  });
  const shown = enter * (1 - exit);
  const text = progress(frame, {
    delay: 0.2 * fps,
    durationInFrames: 0.6 * fps,
  });

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      style={{
        position: "absolute",
        insetInlineStart: safeX,
        bottom: safeY,
        display: "flex",
        alignItems: "stretch",
        gap: px(20),
        padding: `${px(20)}px ${px(30)}px`,
        borderRadius: px(18),
        backgroundColor: panelColor,
        fontFamily: FONT_FAMILY,
        color: textColor,
        opacity: shown,
        translate: `0px ${(1 - shown) * px(36)}px`,
        ...style,
      }}
    >
      <div
        style={{
          width: px(8),
          borderRadius: px(4),
          backgroundColor: accentColor,
          scale: `1 ${enter}`,
          transformOrigin: "center bottom",
        }}
      />
      <div style={{ opacity: text * (1 - exit) }}>
        <div
          style={{
            fontSize: px(46),
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: rtl ? undefined : "-0.01em",
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              marginTop: px(6),
              fontSize: px(30),
              fontWeight: 500,
              lineHeight: 1.25,
              opacity: 0.74,
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const lowerThirdSchema = {
  title: { type: "string", default: "", description: "Title" },
  subtitle: { type: "string", default: "", description: "Subtitle" },
  accentColor: {
    type: "color",
    default: "#6C8CFF",
    description: "Accent colour",
    keyframable: false,
  },
  textColor: {
    type: "color",
    default: "#F5F7FF",
    description: "Text colour",
    keyframable: false,
  },
  panelColor: {
    type: "color",
    default: "rgba(7, 11, 26, 0.78)",
    description: "Panel colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Name/title strap anchored to the lower safe area. It animates in, holds,
 * and animates out within its own `durationInFrames`.
 *
 * ```tsx
 * <LowerThird
 *   name="Speaker"
 *   from={1 * fps}
 *   durationInFrames={4 * fps}
 *   title="Dana Levi"
 *   subtitle="Head of Learning"
 * />
 * ```
 */
export const LowerThird = Interactive.create({
  Component: LowerThirdInner,
  schema: lowerThirdSchema,
});
