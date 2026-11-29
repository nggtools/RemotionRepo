import type React from "react";
import { mix, useLayout } from "../../../lib";
import { colors, headingFont, monoFont, tint } from "../theme";
import { Verdict } from "./parts";

export type PathEntry = {
  readonly text: string;
  /** 0 to 1: the entry is in the list. */
  readonly shown?: number;
  /** 0 to 1: the entry is the one that was found, or was just added. */
  readonly lit?: number;
  readonly color?: string;
};

/**
 * PATH drawn as an address book: a list of folders that is searched from
 * top to bottom. `scan` (0 to 1) moves the search marker down the list.
 */
export const PathBook: React.FC<{
  readonly entries: readonly PathEntry[];
  /** 0 to 1: the whole book. */
  readonly shown?: number;
  readonly title?: number;
  readonly scan?: number;
  /** Entry at which the search stops; the last one when omitted. */
  readonly stopAt?: number;
  readonly width?: number;
  readonly size?: number;
}> = ({
  entries,
  shown = 1,
  title = 1,
  scan = 0,
  stopAt,
  width = 520,
  size = 24,
}) => {
  const { px } = useLayout();
  const last = stopAt ?? entries.length - 1;
  const scanning = scan > 0 && scan < 1;
  const position = Math.min(last, Math.floor(scan * (last + 1)));

  return (
    <div
      style={{
        boxSizing: "border-box",
        width: px(width),
        flexShrink: 0,
        padding: px(16),
        borderRadius: px(18),
        border: `${px(3)}px solid ${colors.os}`,
        backgroundColor: colors.surface,
        display: "flex",
        flexDirection: "column",
        gap: px(8),
        opacity: Math.min(1, shown * 1.5),
        translate: `0px ${(1 - shown) * px(24)}px`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          opacity: title,
        }}
      >
        <span
          style={{
            fontFamily: headingFont,
            fontSize: px(size * 1.05),
            fontWeight: 700,
            color: colors.os,
          }}
        >
          ספר הכתובות של התוכנות
        </span>
        <span
          dir="ltr"
          style={{
            fontFamily: monoFont,
            fontSize: px(size),
            fontWeight: 700,
            color: colors.os,
          }}
        >
          PATH
        </span>
      </div>
      {entries.map((entry, index) => {
        const visible = entry.shown ?? 1;
        const lit = entry.lit ?? 0;
        const tone = entry.color ?? colors.ram;
        const visited = scanning && index === position;
        return (
          <div
            key={entry.text}
            dir="ltr"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: px(10),
              padding: `${px(size * 0.22)}px ${px(size * 0.5)}px`,
              borderRadius: px(10),
              border: `${px(2.5)}px solid ${lit > 0.5 ? tone : visited ? colors.os : colors.line}`,
              backgroundColor:
                lit > 0
                  ? tint(tone, mix(0, 22, lit))
                  : visited
                    ? tint(colors.os, 14)
                    : colors.surface,
              fontFamily: monoFont,
              fontSize: px(size),
              fontWeight: 600,
              color: colors.ink,
              opacity: Math.min(1, visible * 1.5),
              translate: `0px ${(1 - visible) * px(14)}px`,
            }}
          >
            <span style={{ whiteSpace: "nowrap" }}>{entry.text}</span>
            {lit > 0 ? (
              <Verdict ok size={size * 1.1} amount={lit} />
            ) : (
              <span style={{ width: px(size * 1.1), height: px(size * 1.1) }} />
            )}
          </div>
        );
      })}
    </div>
  );
};
