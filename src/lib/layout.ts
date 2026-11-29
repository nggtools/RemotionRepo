import { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { type FormatName, getFormatName } from "./formats";

export type Layout = {
  /** Which of the three delivery formats the current canvas matches. */
  readonly format: FormatName;
  readonly width: number;
  readonly height: number;
  /**
   * Converts a size designed for a 1080px-wide canvas into pixels for the
   * current canvas. Use it for font sizes, spacing and radii so one scene
   * reads correctly in landscape, portrait and square.
   */
  readonly px: (designPixels: number) => number;
  /** Horizontal safe-area padding. Keep important content inside it. */
  readonly safeX: number;
  /** Vertical safe-area padding. Keep important content inside it. */
  readonly safeY: number;
};

/**
 * Format-aware layout values for the current composition.
 *
 * The scale is 1 on portrait and square canvases (1080px wide) and 1.33 on
 * 1920x1080, which keeps headlines comfortably readable in every format.
 */
export const useLayout = (): Layout => {
  const { width, height } = useVideoConfig();

  return useMemo(() => {
    const scale = Math.min(width, (height * 4) / 3) / 1080;
    const px = (designPixels: number) => Math.round(designPixels * scale);

    return {
      format: getFormatName(width, height),
      width,
      height,
      px,
      safeX: px(80),
      safeY: px(100),
    };
  }, [width, height]);
};

/** Picks a value for the current format, e.g. a row in landscape and a column in portrait. */
export const pickByFormat = <T>(
  format: FormatName,
  values: { readonly landscape: T; readonly portrait: T; readonly square: T },
): T => values[format];
