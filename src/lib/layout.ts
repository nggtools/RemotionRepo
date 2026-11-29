import { useMemo } from "react";
import { useVideoConfig } from "remotion";
import { type FormatName, getFormatName } from "./formats";

export type Layout = {
  /** Which of the three delivery formats the current canvas matches. */
  readonly format: FormatName;
  readonly width: number;
  readonly height: number;
  /**
   * Converts a size from the 1080-unit design grid into pixels for the
   * current canvas. Use it for font sizes, spacing and radii so one scene
   * reads correctly in landscape, portrait and square, at any output size.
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
 * Sizes are designed on a grid that is 1080 units wide in portrait and
 * square, and 1440 units wide in landscape. On the 720p formats one unit is
 * therefore 0.667px (portrait, square) or 0.889px (landscape), which keeps
 * headlines comfortably readable in every format.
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
