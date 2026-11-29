import type React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { mix, progress, useCues, useLayout, useScene } from "../../../lib";
import { bodyFont, colors, headingFont, monoFont, tint } from "../theme";

export const CHAPTERS = [
  "חומרה ומערכת הפעלה",
  "קבצים וקידוד",
  "הטרמינל",
  "PATH ונתיבים",
  "שפות תכנות",
  "R ו-Python",
  "הסקריפט הראשון",
] as const;

/**
 * Shared layout of every scene: the scene title and the chapter strip at
 * the top, the picture in the middle, and the lower part of the frame left
 * free for the captions.
 */
export const SceneFrame: React.FC<{
  /** Index into CHAPTERS. */
  readonly chapter: number;
  readonly children: React.ReactNode;
}> = ({ chapter, children }) => {
  const { fps } = useVideoConfig();
  const { px, safeX } = useLayout();
  const { scene } = useScene();
  const frame = useCurrentFrame();
  const enter = progress(frame, {
    delay: 0.15 * fps,
    durationInFrames: 0.5 * fps,
  });

  return (
    <AbsoluteFill
      dir="rtl"
      style={{
        padding: `${px(40)}px ${safeX}px ${px(178)}px`,
        gap: px(16),
        fontFamily: bodyFont,
        color: colors.ink,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: px(16),
            opacity: enter,
          }}
        >
          <div
            style={{
              width: px(56 * enter),
              height: px(6),
              borderRadius: px(3),
              backgroundColor: colors.os,
            }}
          />
          <div
            style={{
              fontFamily: headingFont,
              fontSize: px(36),
              fontWeight: 700,
              color: colors.ink,
            }}
          >
            {scene.title}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: px(14) }}>
          <div
            style={{ fontSize: px(22), fontWeight: 600, color: colors.muted }}
          >
            {CHAPTERS[chapter]}
          </div>
          <div style={{ display: "flex", gap: px(5) }}>
            {CHAPTERS.map((name, index) => (
              <div
                key={name}
                style={{
                  width: px(index === chapter ? 44 : 22),
                  height: px(8),
                  borderRadius: px(4),
                  backgroundColor:
                    index === chapter
                      ? colors.os
                      : index < chapter
                        ? colors.muted
                        : colors.line,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

type FlexProps = {
  /** Gap in design units. */
  readonly gap?: number;
  readonly align?: React.CSSProperties["alignItems"];
  readonly justify?: React.CSSProperties["justifyContent"];
  readonly wrap?: boolean;
  readonly ltr?: boolean;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
};

const flex =
  (direction: "row" | "column"): React.FC<FlexProps> =>
  ({ gap = 20, align = "center", justify, wrap, ltr, style, children }) => {
    const { px } = useLayout();
    return (
      <div
        dir={ltr ? "ltr" : undefined}
        style={{
          display: "flex",
          flexDirection: direction,
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? "wrap" : undefined,
          gap: px(gap),
          ...style,
        }}
      >
        {children}
      </div>
    );
  };

export const Row = flex("row");
export const Col = flex("column");

/** A surface with a border, the basic container of the video. */
export const Card: React.FC<{
  readonly color?: string;
  /** Fill strength of `color`, 0 to 100. */
  readonly fill?: number;
  readonly pad?: number;
  readonly width?: number;
  readonly height?: number;
  readonly dashed?: boolean;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({
  color = colors.line,
  fill = 0,
  pad = 20,
  width,
  height,
  dashed,
  style,
  children,
}) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        boxSizing: "border-box",
        width: width === undefined ? undefined : px(width),
        height: height === undefined ? undefined : px(height),
        padding: px(pad),
        borderRadius: px(18),
        border: `${px(3)}px ${dashed ? "dashed" : "solid"} ${color}`,
        backgroundColor: fill > 0 ? tint(color, fill) : colors.surface,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A small label. `solid` fills it with its colour. */
export const Tag: React.FC<{
  readonly color?: string;
  readonly solid?: boolean;
  readonly size?: number;
  readonly ltr?: boolean;
  readonly mono?: boolean;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ color = colors.os, solid, size = 24, ltr, mono, style, children }) => {
  const { px } = useLayout();
  return (
    <div
      dir={ltr || mono ? "ltr" : undefined}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: px(8),
        padding: `${px(size * 0.22)}px ${px(size * 0.62)}px`,
        borderRadius: px(size),
        border: `${px(2.5)}px solid ${color}`,
        backgroundColor: solid ? color : tint(color, 12),
        color: solid ? colors.surface : color,
        fontFamily: mono ? monoFont : headingFont,
        fontSize: px(size),
        fontWeight: 600,
        whiteSpace: "nowrap",
        lineHeight: 1.25,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Body text of a scene. */
export const Note: React.FC<{
  readonly size?: number;
  readonly color?: string;
  readonly weight?: number;
  readonly ltr?: boolean;
  readonly mono?: boolean;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({
  size = 28,
  color = colors.muted,
  weight = 500,
  ltr,
  mono,
  style,
  children,
}) => {
  const { px } = useLayout();
  return (
    <div
      dir={ltr || mono ? "ltr" : undefined}
      style={{
        fontFamily: mono ? monoFont : undefined,
        fontSize: px(size),
        fontWeight: weight,
        color,
        lineHeight: 1.3,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A heading inside a scene. */
export const Title: React.FC<{
  readonly size?: number;
  readonly color?: string;
  readonly ltr?: boolean;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ size = 48, color = colors.ink, ltr, style, children }) => {
  const { px } = useLayout();
  return (
    <div
      dir={ltr ? "ltr" : undefined}
      style={{
        fontFamily: headingFont,
        fontSize: px(size),
        fontWeight: 700,
        color,
        lineHeight: 1.15,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** A term in Hebrew with its English name beside it. */
export const Term: React.FC<{
  readonly he: string;
  readonly en?: string;
  readonly color?: string;
  readonly size?: number;
  /** 0 to 1: how far the English name has arrived. */
  readonly enShown?: number;
}> = ({ he, en, color = colors.ink, size = 48, enShown = 1 }) => {
  const { px } = useLayout();
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: px(14) }}>
      <Title size={size} color={color}>
        {he}
      </Title>
      {en ? (
        <div
          dir="ltr"
          style={{
            fontFamily: headingFont,
            fontSize: px(size * 0.62),
            fontWeight: 500,
            color: colors.muted,
            opacity: enShown,
          }}
        >
          {en}
        </div>
      ) : null}
    </div>
  );
};

/** An arrow that draws itself as `amount` goes from 0 to 1. */
export const Arrow: React.FC<{
  readonly amount?: number;
  /** Length in design units. */
  readonly length?: number;
  readonly to?: "left" | "right" | "down" | "up";
  readonly color?: string;
  readonly label?: string;
  readonly dashed?: boolean;
}> = ({
  amount = 1,
  length = 110,
  to = "left",
  color = colors.ink,
  label,
  dashed,
}) => {
  const { px } = useLayout();
  const size = px(length);
  const thick = px(26);
  const horizontal = to === "left" || to === "right";
  const rotation = { right: 0, down: 90, left: 180, up: 270 }[to];
  const drawn = Math.max(0.001, amount);

  return (
    <div
      style={{
        position: "relative",
        flexShrink: 0,
        width: horizontal ? size : thick,
        height: horizontal ? thick : size,
        opacity: Math.min(1, amount * 3),
      }}
    >
      <svg
        viewBox="0 0 100 26"
        preserveAspectRatio="none"
        width={size}
        height={thick}
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          translate: "-50% -50%",
          rotate: `${rotation}deg`,
          overflow: "visible",
        }}
      >
        <line
          x1={0}
          y1={13}
          x2={mix(0, 92, drawn)}
          y2={13}
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={dashed ? "7 7" : undefined}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M-9 -8 L0 0 L-9 8"
          transform={`translate(${mix(0, 96, drawn)} 13)`}
          fill="none"
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: horizontal ? undefined : "50%",
            bottom: horizontal ? "100%" : undefined,
            translate: horizontal ? "-50% 0" : `${px(18)}px -50%`,
            whiteSpace: "nowrap",
            fontSize: px(20),
            fontWeight: 600,
            color,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

/** A keyboard key. */
export const KeyCap: React.FC<{
  readonly label: string;
  /** 0 to 1: how far the key is pressed. */
  readonly pressed?: number;
  readonly size?: number;
}> = ({ label, pressed = 0, size = 30 }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        padding: `${px(size * 0.35)}px ${px(size * 0.7)}px`,
        borderRadius: px(size * 0.4),
        border: `${px(3)}px solid ${colors.ink}`,
        borderBottomWidth: px(mix(9, 3, pressed)),
        backgroundColor: pressed > 0.5 ? tint(colors.os, 25) : colors.surface,
        translate: `0px ${px(mix(0, 6, pressed))}px`,
        fontFamily: monoFont,
        fontSize: px(size),
        fontWeight: 700,
        color: colors.ink,
      }}
    >
      {label}
    </div>
  );
};

/** A horizontal meter. */
export const Bar: React.FC<{
  /** 0 to 1. */
  readonly amount: number;
  readonly color: string;
  readonly width?: number;
  readonly height?: number;
}> = ({ amount, color, width = 240, height = 18 }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        width: px(width),
        height: px(height),
        borderRadius: px(height / 2),
        backgroundColor: tint(color, 16),
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(1, amount)) * 100}%`,
          height: "100%",
          borderRadius: px(height / 2),
          backgroundColor: color,
        }}
      />
    </div>
  );
};

/** One binary digit in a cell. */
export const BitCell: React.FC<{
  readonly value: 0 | 1 | string;
  readonly size?: number;
  readonly color?: string;
  readonly shown?: number;
  readonly lit?: boolean;
}> = ({ value, size = 44, color = colors.ink, shown = 1, lit }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        width: px(size),
        height: px(size * 1.2),
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: px(size * 0.2),
        border: `${px(2.5)}px solid ${color}`,
        backgroundColor: lit ? color : tint(color, 8),
        color: lit ? colors.surface : color,
        fontFamily: monoFont,
        fontSize: px(size * 0.62),
        fontWeight: 700,
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.6, 1, shown),
      }}
    >
      {value}
    </div>
  );
};

export type Mark = {
  /** The piece of text to mark. */
  readonly match: string;
  /** Cue on which the mark appears; always on when omitted. */
  readonly cue?: string;
  readonly color?: string;
  /** Mark every occurrence, not only the first. */
  readonly all?: boolean;
};

/**
 * Text in which pieces are marked with a coloured background on a cue: one
 * part of a command, the separators of a path.
 */
export const Marked: React.FC<{
  readonly text: string;
  readonly marks?: readonly Mark[];
}> = ({ text, marks = [] }) => {
  const { px } = useLayout();
  const cues = useCues();

  const ranges: { from: number; to: number; mark: Mark }[] = [];
  for (const mark of marks) {
    let at = text.indexOf(mark.match);
    while (at !== -1) {
      const end = at + mark.match.length;
      if (!ranges.some((range) => at < range.to && end > range.from)) {
        ranges.push({ from: at, to: end, mark });
      }

      at = mark.all ? text.indexOf(mark.match, end) : -1;
    }
  }

  ranges.sort((a, b) => a.from - b.from);

  const parts: React.ReactNode[] = [];
  let position = 0;
  for (const range of ranges) {
    if (range.from > position) {
      parts.push(text.slice(position, range.from));
    }

    const color = range.mark.color ?? colors.path;
    const amount = range.mark.cue
      ? cues.at(range.mark.cue, { seconds: 0.3 })
      : 1;
    parts.push(
      <span
        key={range.from}
        style={{
          borderRadius: px(6),
          backgroundColor: `color-mix(in srgb, ${color} ${Math.round(amount * 100)}%, transparent)`,
          color: amount > 0.5 ? colors.terminal : undefined,
          boxShadow: `0 0 0 ${px(3 * amount)}px color-mix(in srgb, ${color} ${Math.round(amount * 100)}%, transparent)`,
        }}
      >
        {text.slice(range.from, range.to)}
      </span>,
    );
    position = range.to;
  }

  if (position < text.length) {
    parts.push(text.slice(position));
  }

  return <>{parts}</>;
};

/** A check mark or a cross, for yes and no. */
export const Verdict: React.FC<{
  readonly ok: boolean;
  readonly size?: number;
  readonly amount?: number;
}> = ({ ok, size = 40, amount = 1 }) => {
  const { px } = useLayout();
  const color = ok ? colors.ram : colors.cpu;
  return (
    <svg
      viewBox="0 0 24 24"
      width={px(size)}
      height={px(size)}
      style={{
        flexShrink: 0,
        opacity: Math.min(1, amount * 2),
        scale: mix(0.5, 1, amount),
      }}
    >
      <circle cx={12} cy={12} r={11} fill={color} />
      <path
        d={ok ? "M6.5 12.5l3.6 3.6L17.5 8.5" : "M8 8l8 8M16 8l-8 8"}
        fill="none"
        stroke={colors.surface}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
