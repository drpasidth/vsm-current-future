import React, { useState } from 'react';
import { fmt } from '../calc.js';

// Nice tick intervals in seconds, picked so the grid has roughly 12 lines or fewer
const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200];

// scaleTotal: seconds that fill the full bar width. Pass the same value to
// both timelines so they share one scale; defaults to this state's own total.
export default function Timeline({ globals, steps, result, scaleTotal }) {
  const [showGrid, setShowGrid] = useState(true);
  if (!steps.length) return null;

  const total = result.totalLTsec || 1;
  const span = Math.max(scaleTotal || total, total, 1);
  const W = 900;
  const barX = 220;
  const barW = W - barX - 20;
  const scale = barW / span;
  const rowH = 34;
  const H = steps.length * rowH + 60;

  // Grid lines every "tick" seconds, with the interval chosen from TICK_STEPS
  const tick = TICK_STEPS.find((t) => span / t <= 12) || TICK_STEPS[TICK_STEPS.length - 1];
  const gridLines = [];
  for (let t = 0; t <= span + 1e-9; t += tick) {
    const x = barX + t * scale;
    gridLines.push(
      <g key={'g' + t}>
        <line x1={x} y1={24} x2={x} y2={H - 40} stroke="#c9d3df" strokeDasharray={t === 0 ? '' : '3 3'} />
        <text x={x} y={22} textAnchor="middle" fontSize="10" fill="#666">{fmt(t, t % 1 ? 1 : 0)} s</text>
      </g>
    );
  }

  let cursor = barX;
  let y = 30;
  const bars = steps.map((s, i) => {
    const row = result.rows[i];
    const wW = (row.wip / Math.max(1e-9, globals.demand)) * result.availSec * scale;
    const pW = row.prodTime * scale;
    const startX = cursor;
    cursor += wW + pW;
    const out = (
      <g key={i}>
        <text x="10" y={y + 14}>{s.name.length > 26 ? s.name.slice(0, 25) + '…' : s.name}</text>
        {wW > 0 && (
          <rect x={startX} y={y} width={wW} height="22" fill="#f5c96b">
            <title>Waiting (WIP {row.wip})</title>
          </rect>
        )}
        <rect x={startX + wW} y={y} width={Math.max(pW, 1)} height="22" fill={s.va ? '#2e9e5b' : '#d9534f'}>
          <title>Processing {fmt(row.prodTime, 1)} s</title>
        </rect>
      </g>
    );
    y += rowH;
    return out;
  });

  return (
    <div>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
        Show time grid
      </label>
      <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} fontFamily="Segoe UI, Arial" fontSize="12">
        <text x="10" y="18" fontWeight="bold" fill="#1f3a5f">
          Lead time ladder (per unit, seconds) — Total {fmt(result.totalLTsec, 0)} s, VA {fmt(result.vaTime, 1)} s
        </text>
        {showGrid && gridLines}
        {bars}
        <rect x={barX} y={y + 10} width="14" height="14" fill="#f5c96b" />
        <text x={barX + 20} y={y + 22}>Waiting (inventory)</text>
        <rect x={barX + 160} y={y + 10} width="14" height="14" fill="#2e9e5b" />
        <text x={barX + 180} y={y + 22}>Value-added</text>
        <rect x={barX + 300} y={y + 10} width="14" height="14" fill="#d9534f" />
        <text x={barX + 320} y={y + 22}>Non value-added</text>
      </svg>
    </div>
  );
}
