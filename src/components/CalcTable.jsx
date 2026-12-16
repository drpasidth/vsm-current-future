import React from 'react';
import { fmt } from '../calc.js';

export default function CalcTable({ result }) {
  if (!result.rows.length) return <p className="muted">No steps.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th className="l">Step</th>
          <th>VA</th>
          <th>C/T (s)</th>
          <th>C/O (min)</th>
          <th>Batch</th>
          <th>Eff. CT (s)</th>
          <th>Uptime %</th>
          <th>Yield %</th>
          <th>Proc. time (s)</th>
          <th>Capacity /day</th>
          <th>Utilization %</th>
          <th>WIP</th>
          <th>Wait (days)</th>
          <th>Operators</th>
        </tr>
      </thead>
      <tbody>
        {result.rows.map((x, i) => (
          <tr key={i} style={i === result.bottleneckIdx ? { background: '#fff7dd' } : undefined}>
            <td className="l">{x.name}</td>
            <td>{x.va ? 'Yes' : 'No'}</td>
            <td>{fmt(x.ct, 1)}</td>
            <td>{fmt(x.cot, 1)}</td>
            <td>{x.batch}</td>
            <td>{fmt(x.effCT, 1)}</td>
            <td>{fmt(x.uptime, 0)}</td>
            <td>{fmt(x.yieldPct * 100, 1)}</td>
            <td>{fmt(x.prodTime, 1)}</td>
            <td>{fmt(x.capacity, 0)}</td>
            <td>{isFinite(x.util) ? fmt(x.util * 100, 0) : '∞'}</td>
            <td>{fmt(x.wip, 0)}</td>
            <td>{fmt(x.waitDays, 2)}</td>
            <td>{fmt(x.operators, 1)}</td>
          </tr>
        ))}
        <tr style={{ fontWeight: 'bold', background: '#eef2f7' }}>
          <td className="l">TOTAL</td>
          <td></td>
          <td>
            {fmt(result.vaTime, 1)} <span className="muted">(VA)</span>
          </td>
          <td colSpan={3}></td>
          <td></td>
          <td></td>
          <td></td>
          <td>{fmt(result.processTime, 1)}</td>
          <td></td>
          <td></td>
          <td>{fmt(result.totalWIP, 0)}</td>
          <td>{fmt(result.leadTimeDays, 2)}</td>
          <td>{fmt(result.totalOps, 1)}</td>
        </tr>
      </tbody>
    </table>
  );
}
