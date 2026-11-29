import type { Caption } from "@remotion/captions";
import type React from "react";
import { useMemo } from "react";
import { interpolate } from "remotion";
import { EASE } from "../animation/easings";
import { FONT_FAMILY } from "../fonts";
import { useLayout } from "../layout";
import { useNarration } from "../narration/context";
import { useNarrationMs } from "../narration/hooks";
import { groupBidiRuns, isRtlText } from "../typography/text";
import { wordsBetween } from "./pages";

type KineticWordsProps = {
  /** Start of the phrase on the narration timeline. */
  readonly fromMs: number;
  /** End of the phrase. */
  readonly toMs: number;
  /** Defaults to the captions of the surrounding `<NarratedVideo>`. */
  readonly captions?: readonly Caption[];
  /**
   * Words to stress, matched without punctuation. They are set in the
   * accent colour and land with a larger movement.
   */
  readonly emphasis?: readonly string[];
  readonly fontFamily?: string;
  /** In design units; converted for the current canvas. */
  readonly fontSize?: number;
  readonly fontWeight?: number;
  readonly color?: string;
  readonly accentColor?: string;
  readonly align?: "start" | "center";
  readonly style?: React.CSSProperties;
};

const normalise = (word: string) =>
  word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Kinetic typography: the words of one spoken phrase arrive on screen at
 * the moment each is spoken. Use it for a short key statement, not for
 * running text. Works for Hebrew, English and mixed phrases.
 *
 * ```tsx
 * <KineticWords fromMs={scene.startMs} toMs={scene.endMs} emphasis={["growth"]} />
 * ```
 */
export const KineticWords: React.FC<KineticWordsProps> = ({
  fromMs,
  toMs,
  captions,
  emphasis = [],
  fontFamily = FONT_FAMILY,
  fontSize = 92,
  fontWeight = 800,
  color = "#FFFFFF",
  accentColor = "#6C8CFF",
  align = "start",
  style,
}) => {
  const narration = useNarration();
  const ms = useNarrationMs();
  const { px } = useLayout();
  const source = captions ?? narration.captions;

  const { runs, direction } = useMemo(() => {
    const words = wordsBetween(source, fromMs, toMs);
    const base = isRtlText(words.map((word) => word.text).join(" "))
      ? ("rtl" as const)
      : ("ltr" as const);
    return {
      direction: base,
      runs: groupBidiRuns(words, (word) => word.text, base),
    };
  }, [source, fromMs, toMs]);

  const stressed = useMemo(() => new Set(emphasis.map(normalise)), [emphasis]);

  return (
    <div
      dir={direction}
      style={{
        fontFamily,
        fontSize: px(fontSize),
        fontWeight,
        lineHeight: 1.15,
        color,
        textAlign: align === "center" ? "center" : "start",
        ...style,
      }}
    >
      {runs.map((run) => (
        <span
          key={run.items[0].startMs}
          dir={run.direction}
          style={{ display: "inline-block" }}
        >
          {run.items.map((word) => {
            const strong = stressed.has(normalise(word.text));
            const arrival = interpolate(
              ms,
              [word.startMs - 60, word.startMs + (strong ? 320 : 220)],
              [0, 1],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: strong ? EASE.springBouncy : EASE.out,
              },
            );

            return (
              <span
                key={word.startMs}
                style={{
                  display: "inline-block",
                  marginInlineEnd: "0.24em",
                  color: strong ? accentColor : undefined,
                  opacity: Math.min(1, arrival * 1.6),
                  translate: `0px ${(1 - arrival) * 0.5}em`,
                  scale: strong ? 0.7 + 0.3 * arrival : 1,
                  transformOrigin: "center bottom",
                }}
              >
                {word.text}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};
