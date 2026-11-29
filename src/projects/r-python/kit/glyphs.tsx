import type React from "react";
import { mix, useLayout } from "../../../lib";
import { colors, headingFont, monoFont, tint } from "../theme";

type GlyphProps = {
  /** Size in design units. */
  readonly size?: number;
  readonly color?: string;
};

const Svg: React.FC<
  GlyphProps & { readonly viewBox?: string; readonly children: React.ReactNode }
> = ({ size = 120, viewBox = "0 0 64 64", children }) => {
  const { px } = useLayout();
  return (
    <svg
      viewBox={viewBox}
      width={px(size)}
      height={px(size)}
      style={{ flexShrink: 0, overflow: "visible" }}
    >
      {children}
    </svg>
  );
};

/** The pantry: shelves with boxes. Stands for storage. */
export const Pantry: React.FC<GlyphProps> = ({
  size,
  color = colors.storage,
}) => (
  <Svg size={size}>
    <rect
      x={6}
      y={5}
      width={52}
      height={54}
      rx={5}
      fill={tint(color, 14)}
      stroke={color}
      strokeWidth={3}
    />
    <path d="M6 23h52M6 41h52" stroke={color} strokeWidth={3} />
    <rect x={12} y={11} width={10} height={12} rx={2} fill={color} />
    <rect x={26} y={14} width={8} height={9} rx={2} fill={color} />
    <rect x={40} y={10} width={12} height={13} rx={2} fill={color} />
    <rect x={14} y={30} width={14} height={11} rx={2} fill={color} />
    <rect x={34} y={32} width={9} height={9} rx={2} fill={color} />
    <rect x={11} y={48} width={9} height={11} rx={2} fill={color} />
    <rect x={25} y={46} width={13} height={13} rx={2} fill={color} />
    <rect x={43} y={49} width={9} height={10} rx={2} fill={color} />
  </Svg>
);

/** The worktop: a counter with a board on it. Stands for working memory. */
export const Worktop: React.FC<GlyphProps> = ({ size, color = colors.ram }) => (
  <Svg size={size}>
    <rect x={3} y={30} width={58} height={8} rx={3} fill={color} />
    <path
      d="M10 38v20M54 38v20"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
    />
    <rect
      x={14}
      y={40}
      width={36}
      height={14}
      rx={3}
      fill={tint(color, 18)}
      stroke={color}
      strokeWidth={2.5}
    />
    <rect
      x={12}
      y={21}
      width={24}
      height={7}
      rx={2}
      fill={tint(color, 30)}
      stroke={color}
      strokeWidth={2.5}
    />
    <circle
      cx={46}
      cy={22}
      r={6}
      fill={tint(color, 30)}
      stroke={color}
      strokeWidth={2.5}
    />
  </Svg>
);

/** The cook: a chef's hat. Stands for the processor. */
export const Cook: React.FC<GlyphProps> = ({ size, color = colors.cpu }) => (
  <Svg size={size}>
    <path
      d="M18 40c-8-1-12-7-11-14 1-6 7-10 13-8 2-7 8-11 14-10 6 0 11 4 12 10 6-2 12 2 12 9 0 7-5 12-12 13z"
      fill={tint(color, 14)}
      stroke={color}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <rect x={17} y={40} width={30} height={14} rx={3} fill={color} />
    <path
      d="M25 28v9M32 26v11M39 28v9"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </Svg>
);

/** A file: a page with a folded corner and its extension on a badge. */
export const FileGlyph: React.FC<
  GlyphProps & {
    /** Extension shown on the badge, with its dot: ".csv". */
    readonly ext?: string;
    /** Number of text lines drawn on the page. */
    readonly lines?: number;
    readonly shown?: number;
  }
> = ({ size = 90, color = colors.ink, ext, lines = 3, shown = 1 }) => {
  const { px } = useLayout();
  return (
    <div
      style={{
        position: "relative",
        flexShrink: 0,
        width: px(size * 0.8),
        height: px(size),
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.6, 1, shown),
      }}
    >
      <svg
        viewBox="0 0 40 50"
        width={px(size * 0.8)}
        height={px(size)}
        style={{ overflow: "visible" }}
      >
        <path
          d="M4 2h22l10 10v36H4z"
          fill={colors.surface}
          stroke={color}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        <path
          d="M26 2v10h10"
          fill="none"
          stroke={color}
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
        {Array.from({ length: lines }, (_, index) => (
          <path
            key={index}
            d={`M10 ${20 + index * 6}h${index === lines - 1 ? 12 : 20}`}
            stroke={tint(color, 45)}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        ))}
      </svg>
      {ext ? (
        <div
          dir="ltr"
          style={{
            position: "absolute",
            left: "50%",
            bottom: px(-size * 0.1),
            translate: "-50% 0",
            padding: `${px(size * 0.02)}px ${px(size * 0.1)}px`,
            borderRadius: px(size * 0.08),
            backgroundColor: color,
            color: colors.surface,
            fontFamily: monoFont,
            fontSize: px(size * 0.2),
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {ext}
        </div>
      ) : null}
    </div>
  );
};

/** A folder. */
export const FolderGlyph: React.FC<
  GlyphProps & { readonly shown?: number; readonly open?: boolean }
> = ({ size = 80, color = colors.storage, shown = 1, open }) => {
  const { px } = useLayout();
  return (
    <svg
      viewBox="0 0 48 40"
      width={px(size)}
      height={px(size * 0.83)}
      style={{
        flexShrink: 0,
        overflow: "visible",
        opacity: Math.min(1, shown * 1.5),
        scale: mix(0.6, 1, shown),
      }}
    >
      <path
        d="M3 6h15l5 6h22v25H3z"
        fill={tint(color, open ? 45 : 22)}
        stroke={color}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <path d="M3 17h42" stroke={color} strokeWidth={2.8} />
    </svg>
  );
};

export const HW = {
  storage: {
    color: colors.storage,
    kitchen: "מחסן מצרכים",
    he: "אחסון",
    en: "Storage",
    Glyph: Pantry,
  },
  ram: {
    color: colors.ram,
    kitchen: "משטח עבודה",
    he: "זיכרון עבודה",
    en: "RAM",
    Glyph: Worktop,
  },
  cpu: {
    color: colors.cpu,
    kitchen: "טבח",
    he: "מעבד",
    en: "CPU",
    Glyph: Cook,
  },
} as const;

export type HwKind = keyof typeof HW;

/**
 * One of the three hardware components, drawn as its kitchen picture with
 * its name. The same tile returns throughout the lesson.
 */
export const HwTile: React.FC<{
  readonly kind: HwKind;
  /** Width in design units. */
  readonly width?: number;
  /** 0 to 1: the whole tile. */
  readonly shown?: number;
  /** 0 to 1: the kitchen name above the picture. */
  readonly kitchen?: number;
  /** 0 to 1: the hardware name below the picture. */
  readonly tech?: number;
  /** 0 to 1: how strongly the tile is lit. */
  readonly active?: number;
  readonly glyph?: number;
  /** Smaller name, for tiles in a tight row. */
  readonly compact?: boolean;
  readonly children?: React.ReactNode;
}> = ({
  kind,
  width = 250,
  shown = 1,
  kitchen = 0,
  tech = 1,
  active = 0,
  glyph = 96,
  compact,
  children,
}) => {
  const { px } = useLayout();
  const part = HW[kind];
  return (
    <div
      style={{
        boxSizing: "border-box",
        width: px(width),
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: px(8),
        padding: `${px(14)}px ${px(12)}px`,
        borderRadius: px(20),
        border: `${px(3)}px solid ${part.color}`,
        backgroundColor: tint(part.color, mix(7, 24, active)),
        opacity: Math.min(1, shown * 1.5),
        translate: `0px ${(1 - shown) * px(26)}px`,
      }}
    >
      {kitchen > 0 ? (
        <div
          style={{
            fontSize: px(24),
            fontWeight: 600,
            color: colors.muted,
            opacity: kitchen,
          }}
        >
          {part.kitchen}
        </div>
      ) : null}
      <part.Glyph size={glyph} />
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: px(compact ? 6 : 10),
          whiteSpace: "nowrap",
          opacity: tech,
          fontFamily: headingFont,
          color: part.color,
        }}
      >
        <span style={{ fontSize: px(compact ? 24 : 30), fontWeight: 700 }}>
          {part.he}
        </span>
        <span
          dir="ltr"
          style={{ fontSize: px(compact ? 17 : 22), fontWeight: 600 }}
        >
          {part.en}
        </span>
      </div>
      {children}
    </div>
  );
};

/** A mouse pointer. */
export const Pointer: React.FC<GlyphProps> = ({
  size = 40,
  color = colors.ink,
}) => (
  <Svg size={size} viewBox="0 0 24 24">
    <path
      d="M5 3l14 8-6 1.6L10.5 19z"
      fill={color}
      stroke={colors.surface}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Svg>
);
