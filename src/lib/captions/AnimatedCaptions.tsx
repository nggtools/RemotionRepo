import type { Caption } from "@remotion/captions";
import type React from "react";
import { useMemo } from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { EASE } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { useNarration } from "../narration/context";
import { useNarrationMs } from "../narration/hooks";
import { groupBidiRuns, isRtlText } from "../typography/text";
import {
  type CaptionWord,
  pageAt,
  paginateCaptions,
  type PageOptions,
} from "./pages";

export type CaptionVariant = "highlight" | "karaoke" | "pop";

type AnimatedCaptionsProps = PageOptions & {
  /** Defaults to the captions of the surrounding `<NarratedVideo>`. */
  readonly captions?: readonly Caption[];
  /**
   * - `highlight`: the word being spoken sits on a coloured pill.
   * - `karaoke`: words light up as they are spoken; upcoming words are dim.
   * - `pop`: each word appears, slightly enlarged, as it is spoken.
   */
  readonly variant?: CaptionVariant;
  readonly position?: "bottom" | "center" | "top";
  readonly fontFamily?: string;
  /** In design units; converted for the current canvas. */
  readonly fontSize?: number;
  readonly fontWeight?: number;
  readonly color?: string;
  /** Colour of the word being spoken. */
  readonly activeColor?: string;
  /** Text colour on the pill of the `highlight` variant. */
  readonly activeTextColor?: string;
  /** Colour of words not yet spoken in the `karaoke` variant. */
  readonly dimColor?: string;
  /** Background behind the whole caption, for legibility over busy scenes. */
  readonly panelColor?: string;
  readonly style?: React.CSSProperties;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Word: React.FC<{
  readonly word: CaptionWord;
  readonly ms: number;
  readonly variant: CaptionVariant;
  readonly color: string;
  readonly activeColor: string;
  readonly activeTextColor: string;
  readonly dimColor: string;
}> = ({ word, ms, variant, color, activeColor, activeTextColor, dimColor }) => {
  const active = ms >= word.startMs && ms < word.endMs;
  const spoken = ms >= word.startMs;
  // Eased over the first 120 ms of the word, whatever the frame rate.
  const arrival = interpolate(ms, [word.startMs, word.startMs + 120], [0, 1], {
    ...clamp,
    easing: EASE.out,
  });

  const base: React.CSSProperties = {
    display: "inline-block",
    padding: "0.04em 0.16em",
    margin: "0 0.07em",
    borderRadius: "0.22em",
  };

  if (variant === "highlight") {
    return (
      <span
        style={{
          ...base,
          color: active ? activeTextColor : color,
          backgroundColor: active ? activeColor : "transparent",
          scale: active ? 1 + 0.06 * arrival : 1,
        }}
      >
        {word.text}
      </span>
    );
  }

  if (variant === "karaoke") {
    return (
      <span
        style={{
          ...base,
          color: active ? activeColor : spoken ? color : dimColor,
        }}
      >
        {word.text}
      </span>
    );
  }

  return (
    <span
      style={{
        ...base,
        color: active ? activeColor : color,
        opacity: arrival,
        scale: 0.8 + 0.2 * arrival,
        translate: `0px ${(1 - arrival) * 0.25}em`,
      }}
    >
      {word.text}
    </span>
  );
};

/**
 * Word-synchronised captions: short pages, with the word being spoken
 * marked. Handles Hebrew, English and lines that mix both: the line follows
 * the direction of the majority of its words, and a phrase in the other
 * direction keeps its own reading order.
 *
 * Captions support the visuals; they are not the visuals. Place this above
 * the scenes of a `<NarratedVideo>`.
 */
export const AnimatedCaptions: React.FC<AnimatedCaptionsProps> = ({
  captions,
  variant = "highlight",
  position = "bottom",
  fontFamily = FONT_FAMILY,
  fontSize = 54,
  fontWeight = 700,
  color = "#FFFFFF",
  activeColor = "#6C8CFF",
  activeTextColor = "#070B1A",
  dimColor = "rgba(255, 255, 255, 0.45)",
  panelColor = "rgba(7, 11, 26, 0.72)",
  style,
  maxChars,
  maxWords,
  pauseMs,
  lingerMs,
}) => {
  const narration = useNarration();
  const ms = useNarrationMs();
  const { px, safeX, safeY } = useLayout();
  const source = captions ?? narration.captions;

  const pages = useMemo(
    () => paginateCaptions(source, { maxChars, maxWords, pauseMs, lingerMs }),
    [source, maxChars, maxWords, pauseMs, lingerMs],
  );
  const page = pageAt(pages, ms);
  if (!page) {
    return null;
  }

  const direction = isRtlText(page.words.map((word) => word.text).join(" "))
    ? "rtl"
    : "ltr";
  const runs = groupBidiRuns(page.words, (word) => word.text, direction);
  const appear = interpolate(ms, [page.startMs, page.startMs + 150], [0, 1], {
    ...clamp,
    easing: EASE.out,
  });

  return (
    <AbsoluteFill
      style={{
        padding: `${safeY}px ${safeX}px`,
        alignItems: "center",
        justifyContent:
          position === "bottom"
            ? "flex-end"
            : position === "top"
              ? "flex-start"
              : "center",
        pointerEvents: "none",
      }}
    >
      <div
        dir={direction}
        style={{
          maxWidth: "100%",
          padding: `${px(14)}px ${px(26)}px`,
          borderRadius: px(22),
          backgroundColor: panelColor,
          fontFamily,
          fontSize: px(fontSize),
          fontWeight,
          lineHeight: 1.35,
          textAlign: "center",
          color,
          opacity: variant === "pop" ? 1 : appear,
          translate: `0px ${(1 - appear) * px(14)}px`,
          ...style,
        }}
      >
        {runs.map((run) => (
          <span
            key={run.items[0].startMs}
            dir={run.direction}
            style={{ display: "inline-block", whiteSpace: "nowrap" }}
          >
            {run.items.map((word) => (
              <Word
                key={word.startMs}
                word={word}
                ms={ms}
                variant={variant}
                color={color}
                activeColor={activeColor}
                activeTextColor={activeTextColor}
                dimColor={dimColor}
              />
            ))}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
