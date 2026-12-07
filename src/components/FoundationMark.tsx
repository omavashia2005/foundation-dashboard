import React from "react";

const SEGMENTS = Array.from({ length: 12 }, (_, i) => {
  const rad = ((i * 360) / 12) * (Math.PI / 180);
  const cx = 12;
  const cy = 12;
  const rInner = 6.2;
  const rOuter = 10.2;
  return {
    id: i,
    x1: (cx + rInner * Math.cos(rad)).toFixed(2),
    y1: (cy + rInner * Math.sin(rad)).toFixed(2),
    x2: (cx + rOuter * Math.cos(rad)).toFixed(2),
    y2: (cy + rOuter * Math.sin(rad)).toFixed(2),
  };
});

export function FoundationMark({
  size = 18,
  color = "#ffffff",
}: {
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {SEGMENTS.map((seg) => (
        <line
          key={seg.id}
          x1={seg.x1}
          y1={seg.y1}
          x2={seg.x2}
          y2={seg.y2}
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
