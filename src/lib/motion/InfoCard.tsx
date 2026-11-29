import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { mix, progress } from "../animation/easings";
import { FONT_FAMILY, MONO_FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { isRtlText } from "../typography/text";

type InfoCardProps = {
  /** Short index or tag, e.g. "01". */
  readonly label?: string;
  readonly title: string;
  readonly body?: string;
  /** Lays the label beside the text instead of above it. */
  readonly horizontal?: boolean;
  /** Frames to wait before the entrance starts. */
  readonly delay?: number;
  readonly accentColor?: string;
  readonly textColor?: string;
  readonly mutedColor?: string;
  readonly surfaceColor?: string;
  readonly borderColor?: string;
  readonly style?: React.CSSProperties;
};

const InfoCardInner: React.FC<InfoCardProps> = ({
  label,
  title,
  body,
  horizontal = false,
  delay = 0,
  accentColor = "#6C8CFF",
  textColor = "#F5F7FF",
  mutedColor = "#A3ADCC",
  surfaceColor = "rgba(255, 255, 255, 0.06)",
  borderColor = "rgba(255, 255, 255, 0.14)",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const amount = progress(frame, { delay, durationInFrames: 0.8 * fps });
  const rtl = isRtlText(title);

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      style={{
        display: "flex",
        flexDirection: horizontal ? "row" : "column",
        alignItems: horizontal ? "center" : "flex-start",
        gap: horizontal ? px(30) : px(22),
        padding: horizontal ? `${px(28)}px ${px(34)}px` : px(38),
        borderRadius: px(28),
        backgroundColor: surfaceColor,
        outline: `${Math.max(1, px(1.5))}px solid ${borderColor}`,
        fontFamily: FONT_FAMILY,
        color: textColor,
        opacity: amount,
        translate: `0px ${(1 - amount) * px(60)}px`,
        scale: mix(0.96, 1, amount),
        ...style,
      }}
    >
      {label ? (
        <div
          style={{
            flexShrink: 0,
            padding: `${px(8)}px ${px(16)}px`,
            borderRadius: px(12),
            backgroundColor: accentColor,
            color: "#070B1A",
            fontFamily: MONO_FONT_FAMILY,
            fontSize: px(30),
            fontWeight: 700,
          }}
        >
          {label}
        </div>
      ) : null}
      <div>
        <div
          style={{
            fontSize: px(46),
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: rtl ? undefined : "-0.02em",
          }}
        >
          {title}
        </div>
        {body ? (
          <div
            style={{
              marginTop: px(10),
              fontSize: px(31),
              fontWeight: 400,
              lineHeight: 1.35,
              color: mutedColor,
            }}
          >
            {body}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const infoCardSchema = {
  label: { type: "string", default: "", description: "Label" },
  title: { type: "string", default: "", description: "Title" },
  body: { type: "string", default: "", description: "Body" },
  delay: {
    type: "number",
    min: 0,
    step: 1,
    default: 0,
    description: "Delay (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
  accentColor: {
    type: "color",
    default: "#6C8CFF",
    description: "Accent colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Panel with an optional label, a title and supporting copy. Stagger a set
 * of cards by giving each a larger `delay`.
 */
export const InfoCard = Interactive.create({
  Component: InfoCardInner,
  schema: infoCardSchema,
});
