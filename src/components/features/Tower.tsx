"use client";

import { APP_CONFIG, type StatusKategori } from "@/config/app.config";
import { useTween } from "@/lib/useTween";

const CX = 100;
const HALF = 76;
const SKEW = HALF / 2;
const HEIGHT = 340;
const BASE = HEIGHT + SKEW + 4;

const at = (percent: number) => BASE - (HEIGHT * Math.max(0, Math.min(100, percent))) / 100;
const diamond = (y: number) =>
  `${CX - HALF},${y} ${CX},${y - SKEW} ${CX + HALF},${y} ${CX},${y + SKEW}`;

export interface TowerProps {
  value: number;
  low: number;
  high: number;
  status: StatusKategori;
  /** Tinggi awal; isi 0 agar menara tumbuh saat pertama tampil. */
  from?: number;
  className?: string;
}

/** Menara isometrik: tinggi = peluang, garis putus = ambang, kurung = rentang. Teks angka ada di luar. */
export function Tower({ value, low, high, status, from, className }: TowerProps) {
  const y = at(useTween(value, from));
  const paint = (face: "top" | "left" | "right") => ({
    fill: `var(--color-tower-${status}-${face})`,
  });
  const ink = { stroke: "var(--color-fg)", fill: "none" };

  return (
    <svg aria-hidden="true" viewBox={`0 0 190 ${BASE + SKEW + 4}`} className={className}>
      <polygon points={diamond(BASE)} style={{ fill: "var(--color-tower-floor)" }} />
      <g style={ink} strokeWidth={1.5} opacity={0.55}>
        <polygon points={diamond(at(100))} />
        {[CX - HALF, CX + HALF].map((x) => (
          <line key={x} x1={x} y1={BASE} x2={x} y2={at(100)} />
        ))}
      </g>
      <polygon
        style={paint("left")}
        points={`${CX - HALF},${y} ${CX},${y + SKEW} ${CX},${BASE + SKEW} ${CX - HALF},${BASE}`}
      />
      <polygon
        style={paint("right")}
        points={`${CX},${y + SKEW} ${CX + HALF},${y} ${CX + HALF},${BASE} ${CX},${BASE + SKEW}`}
      />
      <polygon points={diamond(y)} style={paint("top")} />
      {[APP_CONFIG.statusThresholds.safe, APP_CONFIG.statusThresholds.target].map((t) => (
        <polyline
          key={t}
          points={`${CX - HALF},${at(t)} ${CX},${at(t) + SKEW} ${CX + HALF},${at(t)}`}
          style={ink}
          strokeWidth={2}
          strokeDasharray="6 5"
        />
      ))}
      <path
        d={`M${CX - HALF - 6} ${at(high)}H${CX - HALF - 16}V${at(low)}H${CX - HALF - 6}`}
        style={ink}
        strokeWidth={2.5}
      />
    </svg>
  );
}
