/**
 * The three delivery formats supported by every project in this workspace.
 * 720p is both the default and the maximum output size; a larger size is
 * produced only on the owner's explicit request (see CLAUDE.md).
 *
 * Composition registrations keep their width and height as inline literals
 * (so Remotion Studio can edit them); these constants are the reference
 * values for components, scripts and documentation.
 */
export const FORMATS = {
  landscape: { width: 1280, height: 720, label: "Landscape 16:9" },
  portrait: { width: 720, height: 1280, label: "Portrait 9:16" },
  square: { width: 720, height: 720, label: "Square 1:1" },
} as const;

export type FormatName = keyof typeof FORMATS;

/** The frame rate used by all compositions unless a project decides otherwise. */
export const DEFAULT_FPS = 30;

/**
 * Classifies any canvas size as landscape, portrait or square.
 * Sizes within 10% of a 1:1 ratio count as square.
 */
export const getFormatName = (width: number, height: number): FormatName => {
  const ratio = width / height;
  if (ratio > 1.1) {
    return "landscape";
  }

  if (ratio < 0.9) {
    return "portrait";
  }

  return "square";
};
