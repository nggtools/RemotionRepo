import React from 'react';
import {C, FONT} from '../../design/theme';
import {MONTHS, chartSeries} from '../../videos/copilot-excel/data';

type Props = {
  readonly width: number;
  readonly height: number;
  readonly draw: number; // 0..1
  readonly styled: number; // 0..1 (after "Chart Styles" change)
  readonly title: string;
  readonly titleCaret?: boolean;
  readonly titleEditing?: number;
};

const Y_MIN = 6;
const Y_MAX = 10;

/** Excel-like line chart: one line per service centre across the months. */
export const LineChart: React.FC<Props> = ({
  width,
  height,
  draw,
  styled,
  title,
  titleCaret = false,
  titleEditing = 0,
}) => {
  const plot = {x0: 34, x1: width - 14, y0: 40, y1: height - 50};
  const xs = MONTHS.map(
    (_, i) => plot.x0 + 14 + (i * (plot.x1 - plot.x0 - 28)) / (MONTHS.length - 1),
  );
  const yOf = (v: number) =>
    plot.y1 - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * (plot.y1 - plot.y0);
  const ticks = [6, 7, 8, 9, 10];
  const plotTint = `rgba(16,124,65,${0.045 * styled})`;
  const colors = C.chart;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        backgroundColor: '#FFFFFF',
        border: `1px solid ${C.officeBorder}`,
        boxSizing: 'border-box',
        fontFamily: FONT,
      }}
    >
      <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0}}>
        <rect
          x={plot.x0}
          y={plot.y0}
          width={plot.x1 - plot.x0}
          height={plot.y1 - plot.y0}
          fill={plotTint}
        />
        {ticks.map((v) => (
          <g key={v}>
            <line
              x1={plot.x0}
              x2={plot.x1}
              y1={yOf(v)}
              y2={yOf(v)}
              stroke="#E4E4E4"
              strokeWidth={1}
            />
            <text
              x={plot.x0 - 7}
              y={yOf(v) + 3.5}
              fontSize={10}
              fill="#707070"
              textAnchor="end"
              fontFamily={FONT}
            >
              {v}
            </text>
          </g>
        ))}
        {chartSeries.map((s, si) => {
          const pts = s.values.map((v, i) => [xs[i], yOf(v)] as const);
          let len = 0;
          for (let i = 1; i < pts.length; i++) {
            len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          }
          // stagger the four lines slightly
          const local = Math.min(1, Math.max(0, draw * 1.45 - si * 0.15));
          const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
          return (
            <g key={s.center}>
              <path
                d={d}
                fill="none"
                stroke={colors[si]}
                strokeWidth={2 + styled * 0.8}
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - local)}
              />
              {pts.map((p, i) => {
                const show = local >= i / (pts.length - 1) - 0.001;
                return show ? (
                  <circle
                    key={i}
                    cx={p[0]}
                    cy={p[1]}
                    r={2 + styled * 1.6}
                    fill={styled > 0.5 ? '#FFFFFF' : colors[si]}
                    stroke={colors[si]}
                    strokeWidth={1.5}
                  />
                ) : null;
              })}
            </g>
          );
        })}
        {MONTHS.map((m, i) => (
          <text
            key={m}
            x={xs[i]}
            y={plot.y1 + 15}
            fontSize={10}
            fill="#707070"
            textAnchor="middle"
            fontFamily={FONT}
          >
            {m}
          </text>
        ))}
      </svg>
      {/* Title */}
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 8,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize: 12.5,
            fontWeight: 600,
            color: '#3A3A3A',
            padding: '1px 6px',
            border: titleEditing > 0 ? `1px dashed rgba(31,122,69,${titleEditing})` : '1px solid transparent',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
          <span
            style={{
              display: 'inline-block',
              width: 1.2,
              height: 13,
              marginRight: 1,
              verticalAlign: -2,
              backgroundColor: titleCaret ? '#222' : 'transparent',
            }}
          />
        </div>
      </div>
      {/* Legend */}
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 9,
          display: 'flex',
          justifyContent: 'center',
          gap: 14,
          fontSize: 10.5,
          color: '#555',
          opacity: Math.min(1, draw * 2),
        }}
      >
        {chartSeries.map((s, si) => (
          <span key={s.center} style={{display: 'flex', alignItems: 'center', gap: 5}}>
            <span
              style={{
                width: 14,
                height: 2.5,
                borderRadius: 2,
                backgroundColor: colors[si],
              }}
            />
            {s.center}
          </span>
        ))}
      </div>
    </div>
  );
};
