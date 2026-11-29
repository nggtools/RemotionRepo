import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { progress } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { isRtlText, splitWords } from "./text";

type AnimatedTitleProps = {
  /** The headline. Words rise into view one after another. */
  readonly text: string;
  /** Frames to wait before the first word appears. */
  readonly delay?: number;
  /** Frames between consecutive words. */
  readonly stagger?: number;
  /** Words rendered in the highlight colour, matched case-insensitively. */
  readonly highlightWords?: readonly string[];
  readonly highlightColor?: string;
  readonly style?: React.CSSProperties;
};

const normalise = (word: string) =>
  word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

const AnimatedTitleInner: React.FC<AnimatedTitleProps> = ({
  text,
  delay = 0,
  stagger = 3,
  highlightWords,
  highlightColor,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = splitWords(text);
  const highlighted = new Set((highlightWords ?? []).map(normalise));

  return (
    <h1
      dir={isRtlText(text) ? "rtl" : "ltr"}
      style={{
        margin: 0,
        fontFamily: FONT_FAMILY,
        fontWeight: 700,
        lineHeight: 1.06,
        letterSpacing: "-0.03em",
        textWrap: "balance",
        ...style,
      }}
    >
      {words.map((word, index) => {
        const amount = progress(frame, {
          delay: delay + index * stagger,
          durationInFrames: Math.round(0.8 * fps),
        });

        return (
          <span
            // Each word sits in a clipping box and rises from below it.
            key={index}
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "top",
              paddingBottom: "0.12em",
              marginBottom: "-0.12em",
              marginInlineEnd: "0.26em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                opacity: amount,
                translate: `0px ${(1 - amount) * 105}%`,
                color: highlighted.has(normalise(word))
                  ? highlightColor
                  : undefined,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </h1>
  );
};

const animatedTitleSchema = {
  ...Interactive.textSchema,
  text: { type: "string", default: "", description: "Text" },
  delay: {
    type: "number",
    min: 0,
    step: 1,
    default: 0,
    description: "Delay (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
  stagger: {
    type: "number",
    min: 0,
    step: 1,
    default: 3,
    description: "Stagger (frames)",
    hiddenFromList: false,
    keyframable: false,
  },
  highlightColor: {
    type: "color",
    default: undefined,
    description: "Highlight colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Headline whose words rise into view one after another.
 * Handles Hebrew and Arabic copy: direction is detected from the text and
 * the animation works on whole words, so letters stay joined.
 *
 * ```tsx
 * <AnimatedTitle
 *   name="Headline"
 *   text="Built in the cloud"
 *   highlightWords={["cloud"]}
 *   highlightColor="#6C8CFF"
 *   style={{ fontSize: 120, color: "white" }}
 * />
 * ```
 */
export const AnimatedTitle = Interactive.create({
  Component: AnimatedTitleInner,
  schema: animatedTitleSchema,
});
