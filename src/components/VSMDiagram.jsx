import React from 'react';
import { fmt } from '../calc.js';

const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export default function VSMDiagram({ globals, steps, result }) {
  if (!steps.length) return <p className="muted">Add process steps to draw the value stream map.</p>;

  const bw = 170, bh = 130, gap = 62, top = 60;
  // Room for the last step, the gap, and the Customer box (drawn at W - 110)
  const W = 120 + steps.length * (bw + gap) + 140;
  const H = 330;

  const elements = [];
  elements.push(
    <g key="title">
      <text x="10" y="22" fontSize="15" fontWeight="bold" fill="#1f3a5f">
        {globals.vsName} — Current state VSM
      </text>
      <text x="10" y="40" fill="#555">
        Demand: {fmt(globals.demand, 0)} units/day · Takt: {fmt(result.taktSec, 1)} s · Shifts: {globals.shifts}
      </text>
    </g>
  );

  // Supplier & customer
  elements.push(
    <g key="ends">
      <rect x="10" y={top} width="90" height="60" fill="#fff" stroke="#333" strokeWidth="1.5" />
      <text x="55" y={top + 25} textAnchor="middle" fontWeight="bold">Supplier</text>
      <text x="55" y={top + 42} textAnchor="middle">Raw material</text>
      <rect x={W - 110} y={top} width="100" height="60" fill="#fff" stroke="#333" strokeWidth="1.5" />
      <text x={W - 60} y={top + 25} textAnchor="middle" fontWeight="bold">Customer</text>
      <text x={W - 60} y={top + 42} textAnchor="middle">{fmt(globals.demand, 0)} / day</text>
      <line x1="100" y1={top + 30} x2="120" y2={top + 30} stroke="#333" strokeWidth="1.5" markerEnd="url(#vsm-arr)" />
    </g>
  );

  let x = 120;
  steps.forEach((s, i) => {
    const row = result.rows[i];
    const isBn = i === result.bottleneckIdx;
    const color = s.va ? '#eaf6ee' : '#fbeaea';
    const stroke = isBn ? '#d9a21b' : '#333';
    const sw = isBn ? 3 : 1.5;
    const nextX = x + bw;
    const hasNext = i < steps.length - 1;
    const endX = hasNext ? nextX + gap : W - 110;
    const ix = nextX + gap / 2;
    const iy = top + bh / 2 + 20;

    elements.push(
      <g key={'p' + i}>
        <rect x={x} y={top} width={bw} height={bh} fill={color} stroke={stroke} strokeWidth={sw} />
        <text x={x + bw / 2} y={top + 18} textAnchor="middle" fontWeight="bold">{truncate(s.name, 22)}</text>
        <text x={x + 8} y={top + 36}>C/T: {fmt(s.ct, 1)} s</text>
        <text x={x + 8} y={top + 52}>C/O: {fmt(s.cot, 1)} min · Batch {s.batch}</text>
        <text x={x + 8} y={top + 68}>Uptime: {fmt(s.uptime, 0)}% · Ops: {fmt(s.operators, 1)}</text>
        <text x={x + 8} y={top + 84}>Yield: {fmt(row.yieldPct * 100, 1)}%</text>
        <text x={x + 8} y={top + 100} fill={row.util > 1 ? '#b93a3a' : '#1c6b3a'}>
          Cap: {fmt(row.capacity, 0)}/day · Util {fmt(row.util * 100, 0)}%
        </text>
        <text x={x + 8} y={top + 118} fontSize="10" fill="#555">
          {s.va ? 'Value-added' : 'Non value-added'}{isBn ? ' · BOTTLENECK' : ''}
        </text>

        <rect x={x} y={top + bh + 12} width={bw} height="38" fill="#fff" stroke="#888" />
        <text x={x + bw / 2} y={top + bh + 28} textAnchor="middle">Proc. time {fmt(row.prodTime, 1)} s</text>
        <text x={x + bw / 2} y={top + bh + 42} textAnchor="middle" fill="#555">
          Eff. CT {fmt(row.effCT, 1)} s/unit
        </text>
      </g>
    );

    if (hasNext) {
      elements.push(
        <g key={'a' + i}>
          <line x1={nextX} y1={top + bh / 2} x2={endX} y2={top + bh / 2} stroke="#333" strokeWidth="1.5" markerEnd="url(#vsm-arr)" />
          <polygon points={`${ix - 11},${iy} ${ix + 11},${iy} ${ix},${iy - 18}`} fill="#ffe9a8" stroke="#333" />
          <text x={ix} y={iy + 16} textAnchor="middle" fontWeight="bold">{fmt(result.rows[i + 1].wip, 0)}</text>
          <text x={ix} y={top + bh / 2 - 10} textAnchor="middle" fontSize="10" fill="#555">Push</text>
        </g>
      );
    } else {
      elements.push(
        <g key={'a' + i}>
          <line x1={nextX} y1={top + bh / 2} x2={W - 110} y2={top + bh / 2} stroke="#333" strokeWidth="1.5" markerEnd="url(#vsm-arr)" />
          <text x={ix + 40} y={top + bh / 2 - 10} textAnchor="middle" fontSize="10" fill="#555">Shipping</text>
        </g>
      );
    }
    x += bw + gap;
  });

  elements.push(
    <line key="info" x1={W - 55} y1={top + 60} x2={W - 55} y2={top + bh + 70} stroke="#888" strokeDasharray="4 3" />
  );

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} fontFamily="Segoe UI, Arial" fontSize="12">
      <defs>
        <marker id="vsm-arr" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="#333" />
        </marker>
      </defs>
      {elements}
    </svg>
  );
}
