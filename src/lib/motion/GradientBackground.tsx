import type React from "react";
import {
  AbsoluteFill,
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
  /** Draws a faint grid over the gradient. */
  readonly showGrid?: boolean;
  /** How fast the glows drift. 0 keeps them still. */
  readonly speed?: number;
};

const GradientBackgroundInner: React.FC<GradientBackgroundProps> = ({
  color = "#070B1A",
  colorAlt = "#0F1838",
  glowA = "#6C8CFF",
  glowB = "#27D3C3",
  showGrid = true,
  speed = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const time = (frame / fps) * speed;
  const reach = Math.max(width, height);
  const cell = Math.round(Math.min(width, height) / 12);

  // Two slow, out-of-phase orbits. Radial gradients are used instead of
  // CSS blur filters because they render quickly at any resolution.
  const ax = 22 + Math.sin(time * 0.35) * 9;
  const ay = 24 + Math.cos(time * 0.28) * 8;
  const bx = 80 + Math.cos(time * 0.3 + 1.4) * 9;
  const by = 78 + Math.sin(time * 0.24 + 0.6) * 9;

  return (
    <>
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, ${color} 0%, ${colorAlt} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.5,
          background: `radial-gradient(${reach * 0.55}px circle at ${ax}% ${ay}%, ${glowA} 0%, transparent 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.32,
          background: `radial-gradient(${reach * 0.5}px circle at ${bx}% ${by}%, ${glowB} 0%, transparent 70%)`,
        }}
      />
      {showGrid ? (
        <AbsoluteFill
          style={{
            opacity: 0.07,
            backgroundImage:
              "linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)",
            backgroundSize: `${cell}px ${cell}px`,
            backgroundPosition: "center",
            maskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 78%)",
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.42) 100%)",
        }}
      />
    </>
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
    default: true,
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
 */
export const GradientBackground = Interactive.create({
  Component: GradientBackgroundInner,
  layout: "absolute-fill",
  schema: gradientBackgroundSchema,
});
