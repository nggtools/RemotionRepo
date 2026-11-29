import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { isRtlText } from "./text";

type KickerProps = {
  /** Short label shown above a headline. */
  readonly text: string;
  /** Colour of the leading bar. */
  readonly accentColor?: string;
  /** Frames to wait before the entrance starts. */
  readonly delay?: number;
  readonly style?: React.CSSProperties;
};

const KickerInner: React.FC<KickerProps> = ({
  text,
  accentColor = "#6C8CFF",
  delay = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar = progress(frame, { delay, durationInFrames: 0.6 * fps });
  const label = progress(frame, {
    delay: delay + 0.15 * fps,
    durationInFrames: 0.6 * fps,
  });
  const rtl = isRtlText(text);

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.9em",
        fontFamily: FONT_FAMILY,
        fontWeight: 600,
        // Tracking and capitals break joined scripts, so they are Latin-only.
        letterSpacing: rtl ? undefined : "0.18em",
        textTransform: rtl ? undefined : "uppercase",
        ...style,
      }}
    >
      <div
        style={{
          width: "2.6em",
          height: "0.16em",
          borderRadius: "0.08em",
          backgroundColor: accentColor,
          scale: `${bar} 1`,
          transformOrigin: rtl ? "right center" : "left center",
        }}
      />
      <span
        style={{
          opacity: label,
          translate: `${(1 - label) * (rtl ? 0.8 : -0.8)}em 0px`,
        }}
      >
        {text}
      </span>
    </div>
  );
};

const kickerSchema = {
  ...Interactive.textSchema,
  text: { type: "string", default: "", description: "Text" },
  accentColor: {
    type: "color",
    default: "#6C8CFF",
    description: "Accent colour",
    keyframable: false,
  },
  delay: {
    type: "number",
    min: 0,
    step: 1,
    default: 0,
    description: "Delay (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/** Small tracked label with an accent bar, placed above a headline. */
export const Kicker = Interactive.create({
  Component: KickerInner,
  schema: kickerSchema,
});
