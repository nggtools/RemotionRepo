import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type GradientBackgroundProps = {
  /** Base colour at the top of the frame. */
  readonly color?: string;
  /** Base colour at the bottom of the frame. */
  readonly colorAlt?: string;
  /** Colour of the first glow. */
  readonly glowA?: string;
  /** Colour of the second glow. */
  readonly glowB?: string;
  /** Draws a faint grid over the gradient. Off by default: it adds render time. */
  readonly showGrid?: boolean;
  /** How fast the glows drift. 0 keeps them still. */
  readonly speed?: number;
};

const GradientBackgroundInner: React.FC<GradientBackgroundProps> = ({
  color = "#070B1A",
  colorAlt = "#0F1838",
  glowA = "#6C8CFF",
  glowB = "#27D3C3",
  showGrid = false,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const time = (frame / fps) * speed;
  const reach = Math.max(width, height);
  const cell = Math.round(Math.min(width, height) / 12);

  // Two slow, out-of-phase orbits, as percentages of the frame.
  const ax = 22 + Math.sin(time * 0.35) * 9;
  const ay = 24 + Math.cos(time * 0.28) * 8;
  const bx = 80 + Math.cos(time * 0.3 + 1.4) * 9;
  const by = 78 + Math.sin(time * 0.24 + 0.6) * 9;

  // Everything is painted as the background of one element. Stacking the
  // glows, grid and vignette as separate translucent full-frame layers
  // looked the same but measured slower on CPU-only machines, because each
  // layer is blended on every frame. Listed top-most first.
  const layers = [
    "radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.42) 100%)",
    ...(showGrid
      ? [
          "linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
        ]
      : []),
    `radial-gradient(${reach * 0.5}px circle at ${bx}% ${by}%, color-mix(in srgb, ${glowB} 32%, transparent) 0%, transparent 70%)`,
    `radial-gradient(${reach * 0.55}px circle at ${ax}% ${ay}%, color-mix(in srgb, ${glowA} 50%, transparent) 0%, transparent 70%)`,
    `linear-gradient(160deg, ${color} 0%, ${colorAlt} 100%)`,
  ];
  const gridSize = `${cell}px ${cell}px`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: layers.join(", "),
        backgroundSize: showGrid
          ? `auto, ${gridSize}, ${gridSize}, auto, auto, auto`
          : "auto",
        backgroundPosition: "center",
      }}
    />
  );
};

const gradientBackgroundSchema = {
  color: {
    type: "color",
    default: "#070B1A",
    description: "Top colour",
    keyframable: false,
  },
  colorAlt: {
    type: "color",
    default: "#0F1838",
    description: "Bottom colour",
    keyframable: false,
  },
  glowA: {
    type: "color",
    default: "#6C8CFF",
    description: "First glow",
    keyframable: false,
  },
  glowB: {
    type: "color",
    default: "#27D3C3",
    description: "Second glow",
    keyframable: false,
  },
  showGrid: {
    type: "boolean",
    default: false,
    description: "Show grid",
    keyframable: false,
  },
  speed: {
    type: "number",
    min: 0,
    step: 0.1,
    default: 1,
    description: "Drift speed",
    hiddenFromList: false,
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/**
 * Full-frame animated backdrop: a two-colour gradient, two drifting glows,
 * an optional grid and a soft vignette.
 *
 * Gradients are among the more expensive things to draw without a GPU. Set
 * `speed={0}` for a still backdrop, which is the cheapest option.
 */
export const GradientBackground = Interactive.create({
  Component: GradientBackgroundInner,
  layout: "absolute-fill",
  schema: gradientBackgroundSchema,
});
