import type React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Icon, mix, OnCue, useCues, useLayout } from "../../../lib";
import { colors, monoFont, tint } from "../theme";
import { type Mark, Marked } from "./parts";

/**
 * A simplified application window: a title bar and a body. It is a
 * diagram of a window, not a copy of any real program.
 */
export const Window: React.FC<{
  readonly title: string;
  readonly dark?: boolean;
  /** Width and height in design units. */
  readonly width?: number;
  readonly height?: number;
  readonly pad?: number;
  readonly accent?: string;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({ title, dark, width, height, pad = 18, accent, style, children }) => {
  const { px } = useLayout();
  const border = dark ? colors.terminal : (accent ?? colors.ink);
  return (
    <div
      dir="ltr"
      style={{
        boxSizing: "border-box",
        width: width === undefined ? undefined : px(width),
        height: height === undefined ? undefined : px(height),
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        borderRadius: px(14),
        border: `${px(3)}px solid ${border}`,
        backgroundColor: dark ? colors.terminal : colors.surface,
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${px(7)}px ${px(14)}px`,
          backgroundColor: dark
            ? colors.terminalBar
            : tint(accent ?? colors.ink, 10),
          color: dark ? colors.terminalDim : colors.ink,
          fontFamily: monoFont,
          fontSize: px(17),
          fontWeight: 600,
        }}
      >
        <span>{title}</span>
        <span style={{ display: "flex", gap: px(8) }}>
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              style={{
                width: px(11),
                height: px(11),
                borderRadius: px(3),
                backgroundColor: dark ? colors.terminalDim : colors.line,
              }}
            />
          ))}
        </span>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          padding: px(pad),
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export type Line = {
  /** Text that is typed: a command, or a line in an editor. */
  readonly cmd?: string;
  /** Text that is printed: the answer of a program. */
  readonly out?: React.ReactNode;
  /** Cue on which typing starts or the output appears. Shown from the start when omitted. */
  readonly cue?: string;
  /** Cue on which the empty prompt appears, when that is well before typing starts. */
  readonly promptCue?: string;
  /** Prompt sign in front of a typed line. `null` for none (an editor). */
  readonly prompt?: string | null;
  /** Folder shown on the Git Bash context line above the prompt. */
  readonly where?: string;
  readonly marks?: readonly Mark[];
  readonly color?: string;
};

const PROMPT_COLORS: Record<string, string> = {
  $: colors.prompt,
  ">>>": colors.path,
  ">": "#7CB7FF",
};

/**
 * Lines of monospaced text that are typed and answered on storyboard cues.
 * The body of a terminal and of an editor.
 */
export const TextLines: React.FC<{
  readonly lines: readonly Line[];
  /** Font size in design units. */
  readonly size?: number;
  readonly dark?: boolean;
  readonly cursor?: boolean;
}> = ({ lines, size = 26, dark = true, cursor = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { px } = useLayout();
  const cues = useCues();
  const text = dark ? colors.terminalText : colors.ink;

  const states = lines.map((line) => {
    const start = line.cue ? cues.frame(line.cue) : Number.NEGATIVE_INFINITY;
    if (line.cmd === undefined) {
      return { visible: frame >= start, typed: 0, done: true };
    }

    const typingFrames = Math.min(1.1, line.cmd.length * 0.07) * fps;
    const typed = Math.round(
      line.cmd.length *
        Math.min(1, Math.max(0, (frame - start) / Math.max(1, typingFrames))),
    );
    return {
      visible:
        frame >=
        (line.promptCue ? cues.frame(line.promptCue) : start - 0.35 * fps),
      typed,
      done: typed >= line.cmd.length,
    };
  });
  const lastVisible = states.map((state) => state.visible).lastIndexOf(true);

  return (
    <div
      dir="ltr"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: px(size * 0.28),
        fontFamily: monoFont,
        fontSize: px(size),
        lineHeight: 1.3,
        color: text,
        textAlign: "left",
      }}
    >
      {lines.map((line, index) => {
        const state = states[index];
        if (!state.visible) {
          return null;
        }

        if (line.cmd === undefined) {
          const style: React.CSSProperties = {
            color: line.color ?? (dark ? colors.terminalDim : colors.muted),
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          };
          const content =
            typeof line.out === "string" ? (
              <Marked text={line.out} marks={line.marks} />
            ) : (
              line.out
            );
          return line.cue ? (
            <OnCue
              key={index}
              cue={line.cue}
              seconds={0.25}
              from="none"
              style={style}
            >
              {content}
            </OnCue>
          ) : (
            <div key={index} style={style}>
              {content}
            </div>
          );
        }

        const prompt = line.prompt === undefined ? "$" : line.prompt;
        return (
          <div key={index}>
            {line.where ? (
              <div style={{ fontSize: px(size * 0.78), whiteSpace: "pre" }}>
                <span style={{ color: colors.prompt }}>user@pc</span>{" "}
                <span style={{ color: colors.env }}>MINGW64</span>{" "}
                <span style={{ color: colors.path }}>{line.where}</span>
              </div>
            ) : null}
            <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {prompt ? (
                <span
                  style={{
                    color: PROMPT_COLORS[prompt] ?? colors.prompt,
                    fontWeight: 700,
                  }}
                >
                  {prompt}{" "}
                </span>
              ) : null}
              <span style={{ color: line.color ?? text }}>
                {state.done ? (
                  <Marked text={line.cmd} marks={line.marks} />
                ) : (
                  line.cmd.slice(0, state.typed)
                )}
              </span>
              {cursor && index === lastVisible ? (
                <span
                  style={{
                    display: "inline-block",
                    width: px(size * 0.55),
                    height: px(size * 1.05),
                    marginLeft: px(3),
                    verticalAlign: "text-bottom",
                    backgroundColor: text,
                    opacity: 0.75,
                  }}
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** A terminal window in which commands are typed on cues. */
export const Terminal: React.FC<{
  readonly lines: readonly Line[];
  readonly title?: string;
  readonly width?: number;
  readonly height?: number;
  readonly size?: number;
  readonly style?: React.CSSProperties;
}> = ({
  lines,
  title = "MINGW64: Git Bash",
  width = 620,
  height,
  size = 26,
  style,
}) => (
  <Window dark title={title} width={width} height={height} style={style}>
    <TextLines lines={lines} size={size} />
  </Window>
);

/** A plain text editor window. */
export const Notepad: React.FC<{
  readonly title: string;
  readonly lines?: readonly Line[];
  readonly width?: number;
  readonly height?: number;
  readonly size?: number;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({ title, lines, width = 420, height, size = 28, style, children }) => (
  <Window
    title={title ? `${title} - Notepad` : "Notepad"}
    width={width}
    height={height}
    style={style}
  >
    {lines ? (
      <TextLines
        lines={lines.map((line) => ({ prompt: null, ...line }))}
        size={size}
        dark={false}
      />
    ) : null}
    {children}
  </Window>
);

/** The address bar of a browser or of a file explorer. */
export const AddressBar: React.FC<{
  readonly icon?: "globe" | "search" | "document";
  readonly width?: number;
  readonly size?: number;
  readonly style?: React.CSSProperties;
  readonly children: React.ReactNode;
}> = ({ icon = "globe", width, size = 26, style, children }) => {
  const { px } = useLayout();
  return (
    <div
      dir="ltr"
      style={{
        boxSizing: "border-box",
        width: width === undefined ? undefined : px(width),
        display: "flex",
        alignItems: "center",
        gap: px(12),
        padding: `${px(size * 0.36)}px ${px(size * 0.7)}px`,
        borderRadius: px(size * 1.1),
        border: `${px(3)}px solid ${colors.ink}`,
        backgroundColor: colors.surface,
        fontFamily: monoFont,
        fontSize: px(size),
        fontWeight: 600,
        color: colors.ink,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <Icon icon={icon} size={px(size * 1.1)} color={colors.muted} />
      {children}
    </div>
  );
};

export type Step = {
  readonly label: string;
  readonly cue: string;
  readonly color?: string;
};

/**
 * A route of clicks: chips joined by small chevrons, each arriving on its
 * cue. For menu paths and installation steps.
 */
export const Steps: React.FC<{
  readonly items: readonly Step[];
  readonly ltr?: boolean;
  readonly mono?: boolean;
  readonly size?: number;
  readonly color?: string;
  readonly wrap?: boolean;
}> = ({ items, ltr, mono, size = 24, color = colors.os, wrap }) => {
  const { px } = useLayout();
  const cues = useCues();
  return (
    <div
      dir={ltr ? "ltr" : undefined}
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: wrap ? "wrap" : undefined,
        gap: px(size * 0.4),
        rowGap: px(size * 0.5),
      }}
    >
      {items.map((item, index) => {
        const amount = cues.at(item.cue, { seconds: 0.4 });
        const tone = item.color ?? color;
        return (
          <div
            key={item.cue}
            style={{
              display: "flex",
              alignItems: "center",
              gap: px(size * 0.4),
              opacity: Math.min(1, amount * 1.6),
              translate: `0px ${(1 - amount) * px(16)}px`,
            }}
          >
            {index > 0 ? (
              <svg
                viewBox="0 0 10 16"
                width={px(size * 0.42)}
                height={px(size * 0.68)}
                style={{ scale: ltr ? "1 1" : "-1 1", flexShrink: 0 }}
              >
                <path
                  d="M2 2l6 6-6 6"
                  fill="none"
                  stroke={colors.muted}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
            <div
              dir={ltr || mono ? "ltr" : undefined}
              style={{
                padding: `${px(size * 0.26)}px ${px(size * 0.6)}px`,
                borderRadius: px(size * 0.5),
                border: `${px(2.5)}px solid ${tone}`,
                backgroundColor: tint(tone, mix(40, 12, amount)),
                color: colors.ink,
                fontFamily: mono ? monoFont : undefined,
                fontSize: px(size),
                fontWeight: 600,
                whiteSpace: "nowrap",
                unicodeBidi: "plaintext",
              }}
            >
              {item.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
