import type React from "react";
import {
  Interactive,
  type InteractivitySchema,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MONO_FONT_FAMILY } from "../fonts";

type TypewriterProps = {
  /** Text typed one character at a time. Intended for Latin copy and code. */
  readonly text: string;
  /** Frames to wait before typing starts. */
  readonly delay?: number;
  readonly charactersPerSecond?: number;
  readonly cursorColor?: string;
  readonly style?: React.CSSProperties;
};

const TypewriterInner: React.FC<TypewriterProps> = ({
  text,
  delay = 0,
  charactersPerSecond = 24,
  cursorColor = "currentColor",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const elapsed = Math.max(0, frame - delay);
  const visible = Math.min(
    text.length,
    Math.floor((elapsed / fps) * charactersPerSecond),
  );
  const typing = visible < text.length;
  // The cursor stays solid while typing and blinks twice a second afterwards.
  const cursorOn = typing || Math.floor((frame / fps) * 2) % 2 === 0;

  return (
    <div
      style={{
        fontFamily: MONO_FONT_FAMILY,
        fontWeight: 500,
        whiteSpace: "pre",
        ...style,
      }}
    >
      <span>{text.slice(0, visible)}</span>
      <span
        style={{
          display: "inline-block",
          width: "0.55em",
          height: "1.05em",
          marginLeft: "0.08em",
          verticalAlign: "text-bottom",
          backgroundColor: cursorColor,
          opacity: cursorOn ? 1 : 0,
        }}
      />
      {/* Reserves the full width so surrounding layout does not shift. */}
      <span style={{ visibility: "hidden" }}>{text.slice(visible)}</span>
    </div>
  );
};

const typewriterSchema = {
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
  charactersPerSecond: {
    type: "number",
    min: 1,
    step: 1,
    default: 24,
    description: "Characters per second",
    hiddenFromList: false,
    keyframable: false,
  },
  cursorColor: {
    type: "color",
    default: "currentColor",
    description: "Cursor colour",
    keyframable: false,
  },
} as const satisfies InteractivitySchema;

/** Monospace text typed character by character, with a block cursor. */
export const Typewriter = Interactive.create({
  Component: TypewriterInner,
  schema: typewriterSchema,
});
