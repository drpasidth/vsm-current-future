import React, { useMemo } from 'react';
import { calculate, fmt } from '../calc.js';
import VSMDiagram from './VSMDiagram.jsx';
import Timeline from './Timeline.jsx';

// direction: 'lower' = lower is better, 'higher' = higher is better, 'none' = informational
const METRICS = [
  { key: 'demand', label: 'Customer demand (units/day)', get: (g) => g.demand, dir: 'none', d: 0 },
  { key: 'takt', label: 'Takt time (s)', get: (_, r) => r.taktSec, dir: 'none', d: 1 },
  { key: 'lt', label: 'Total lead time (s/unit)', get: (_, r) => r.totalLTsec, dir: 'lower', d: 0 },
  { key: 'va', label: 'Value-added time (s/unit)', get: (_, r) => r.vaTime, dir: 'higher', d: 1 },
  { key: 'pce', label: 'Process cycle efficiency (%)', get: (_, r) => r.pce, dir: 'higher', d: 2 },
  { key: 'wip', label: 'Total WIP (units)', get: (_, r) => r.totalWIP, dir: 'lower', d: 0 },
  { key: 'days', label: 'Inventory (days of demand)', get: (_, r) => r.leadTimeDays, dir: 'lower', d: 2 },
  { key: 'cap', label: 'Bottleneck capacity (units/day)', get: (_, r) => r.minCap, dir: 'higher', d: 0 },
  { key: 'maxout', label: 'Max output capacity (units/day)', get: (_, r) => r.maxOutput, dir: 'higher', d: 0 },
  { key: 'output', label: 'Output per day (units)', get: (_, r) => r.output, dir: 'higher', d: 0 },
  { key: 'ops', label: 'Total operators', get: (_, r) => r.totalOps, dir: 'lower', d: 1 },
  { key: 'prod', label: 'Productivity (units / labour-h)', get: (_, r) => r.prodPerLabourHour, dir: 'higher', d: 2 },
  { key: 'cost', label: 'Labour cost / unit', get: (_, r) => r.laborCostUnit, dir: 'lower', d: 2 },
  { key: 'steps', label: 'Number of process steps', get: (_, r) => r.rows.length, dir: 'none', d: 0 },
];

function deltaClass(dir, delta) {
  if (dir === 'none' || !isFinite(delta) || Math.abs(delta) < 1e-9) return '';
  const improved = dir === 'lower' ? delta < 0 : delta > 0;
  return improved ? 'good' : 'bad';
}

const pct = (a, b) => (a !== 0 && isFinite(a) ? ((b - a) / Math.abs(a)) * 100 : NaN);
const sign = (v, d) => (v > 0 ? '+' : '') + fmt(v, d);

export default function Comparison({ current, future }) {
  const rc = useMemo(() => calculate(current.globals, current.steps), [current]);
  const rf = useMemo(() => calculate(future.globals, future.steps), [future]);

  const maxSteps = Math.max(current.steps.length, future.steps.length);
  // One scale for both ladders so bar lengths are directly comparable
  const sharedScale = Math.max(rc.totalLTsec, rf.totalLTsec, 1);

  // Benefits of the future state
  const sumCT = (r) => r.rows.reduce((a, x) => a + x.effCT, 0);
  const ctCur = sumCT(rc);
  const ctFut = sumCT(rf);
  const ctRed = ctCur > 0 ? ((ctCur - ctFut) / ctCur) * 100 : 0;
  const extraUnits = rf.maxOutput - rc.maxOutput;
  const shiftMin = current.globals.availTime * current.globals.shifts;
  // Minutes saved to finish the current daily demand with the bottleneck of each state
  const finishCur = rc.maxOutput > 0 ? (current.globals.demand / rc.maxOutput) * shiftMin : NaN;
  const finishFut = rf.maxOutput > 0 ? (current.globals.demand / rf.maxOutput) * shiftMin : NaN;
  const minutesSaved = finishCur - finishFut;

  const benefits = [];
  if (ctCur > 0)
    benefits.push(`Total cycle time (sum of step C/T) reduced by <b>${fmt(Math.max(ctRed, 0), 1)}%</b> (${fmt(ctCur, 1)} s → ${fmt(ctFut, 1)} s per unit).`);
  if (isFinite(extraUnits) && extraUnits > 0)
    benefits.push(`Capacity up by <b>${fmt(extraUnits, 0)} units/day</b> (${fmt(rc.maxOutput, 0)} → ${fmt(rf.maxOutput, 0)}): can accept more orders per day with the same shift time.`);
  if (isFinite(minutesSaved) && minutesSaved > 0)
    benefits.push(`Can finish the current daily demand (${fmt(current.globals.demand, 0)} units) <b>${fmt(minutesSaved, 0)} min earlier</b>.`);
  if (rc.taktSec > 0 && rf.minCap > 0)
    benefits.push(`Takt time is ${fmt(rc.taktSec, 1)} s at current demand. The future bottleneck can produce one unit every ${fmt(rf.availSec / rf.minCap, 1)} s, so the takt can be met with more margin.`);
  const ltDelta = pct(rc.totalLTsec, rf.totalLTsec);
  if (isFinite(ltDelta)) benefits.push(`Lead time changes by ${sign(ltDelta, 1)}% (${fmt(rc.totalLTsec, 0)} s → ${fmt(rf.totalLTsec, 0)} s per unit).`);
  benefits.push(`PCE moves from ${fmt(rc.pce, 2)}% to ${fmt(rf.pce, 2)}%.`);
  if (rf.minCap < future.globals.demand)
    benefits.push(`<span style="color:#b93a3a"><b>Warning:</b> future bottleneck capacity (${fmt(rf.minCap, 0)}/day) is below future demand (${fmt(future.globals.demand, 0)}/day).</span>`);
  else benefits.push(`Future bottleneck capacity (${fmt(rf.minCap, 0)}/day) covers future demand.`);
  if (rf.totalOps < rc.totalOps) benefits.push(`Operators reduced from ${fmt(rc.totalOps, 1)} to ${fmt(rf.totalOps, 1)}.`);
  if (rf.totalWIP < rc.totalWIP) benefits.push(`WIP reduced by ${fmt(rc.totalWIP - rf.totalWIP, 0)} units.`);
  const improvements = benefits;

  return (
    <>
      <h2>Current vs future state — summary</h2>
      <div className="panel" style={{ marginBottom: 14 }}>
        <table className="compare-table">
          <thead>
            <tr>
              <th className="l">Metric</th>
              <th>Current</th>
              <th>Future</th>
              <th>Change</th>
              <th>Change %</th>
            </tr>
          </thead>
          <tbody>
            {METRICS.map((m) => {
              const a = m.get(current.globals, rc);
              const b = m.get(future.globals, rf);
              const d = b - a;
              const p = pct(a, b);
              const cls = deltaClass(m.dir, d);
              return (
                <tr key={m.key}>
                  <td className="l">{m.label}</td>
                  <td>{fmt(a, m.d)}</td>
                  <td>{fmt(b, m.d)}</td>
                  <td className={`delta ${cls}`}>{sign(d, m.d)}</td>
                  <td className={`delta ${cls}`}>{isFinite(p) ? sign(p, 1) + '%' : '-'}</td>
                </tr>
              );
            })}
            <tr>
              <td className="l">Bottleneck</td>
              <td>{rc.bottleneckIdx >= 0 ? current.steps[rc.bottleneckIdx].name : '-'}</td>
              <td>{rf.bottleneckIdx >= 0 ? future.steps[rf.bottleneckIdx].name : '-'}</td>
              <td colSpan={2}></td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Step-by-step comparison</h2>
      <div className="panel" style={{ marginBottom: 14 }}>
        <table className="compare-table">
          <thead>
            <tr>
              <th className="l" rowSpan={2}>#</th>
              <th className="l" colSpan={2}>Step name</th>
              <th colSpan={2}>Value-added</th>
              <th colSpan={2}>Eff. cycle time (s)</th>
              <th colSpan={2}>Capacity (units/day)</th>
              <th colSpan={2}>WIP (units)</th>
              <th colSpan={2}>Operators</th>
            </tr>
            <tr>
              <th className="l">Current</th>
              <th className="l">Future</th>
              <th>Cur</th><th>Fut</th>
              <th>Cur</th><th>Fut</th>
              <th>Cur</th><th>Fut</th>
              <th>Cur</th><th>Fut</th>
              <th>Cur</th><th>Fut</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: maxSteps }).map((_, i) => {
              const c = rc.rows[i];
              const f = rf.rows[i];
              const cs = current.steps[i];
              const fs = future.steps[i];
              const cell = (row, get, d = 0) => (row ? fmt(get(row), d) : '-');
              const ctCls = c && f ? deltaClass('lower', f.effCT - c.effCT) : '';
              const capCls = c && f ? deltaClass('higher', f.capacity - c.capacity) : '';
              const wipCls = c && f ? deltaClass('lower', f.wip - c.wip) : '';
              return (
                <tr key={i}>
                  <td className="l">{i + 1}</td>
                  <td className="l">{cs ? cs.name : <span className="muted">— (new)</span>}</td>
                  <td className="l">{fs ? fs.name : <span className="muted">— (removed)</span>}</td>
                  <td>{c ? (c.va ? 'Yes' : 'No') : '-'}</td>
                  <td>{f ? (f.va ? 'Yes' : 'No') : '-'}</td>
                  <td>{cell(c, (r) => r.effCT, 1)}</td>
                  <td className={ctCls}>{cell(f, (r) => r.effCT, 1)}</td>
                  <td>{cell(c, (r) => r.capacity)}</td>
                  <td className={capCls}>{cell(f, (r) => r.capacity)}</td>
                  <td>{cell(c, (r) => r.wip)}</td>
                  <td className={wipCls}>{cell(f, (r) => r.wip)}</td>
                  <td>{cell(c, (r) => r.operators, 1)}</td>
                  <td>{cell(f, (r) => r.operators, 1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Improvement summary</h2>
      <div className="panel notes">
        <ul>
          {improvements.map((t, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: t }} />
          ))}
        </ul>
      </div>

      <h2 style={{ marginTop: 14 }}>Current state VSM</h2>
      <div className="diagram-wrap">
        <VSMDiagram globals={current.globals} steps={current.steps} result={rc} />
      </div>
      <h2>Future state VSM</h2>
      <div className="diagram-wrap">
        <VSMDiagram globals={future.globals} steps={future.steps} result={rf} />
      </div>

      <h2 style={{ marginTop: 14 }}>Lead time ladder — current state (same scale as future)</h2>
      <div className="diagram-wrap">
        <Timeline globals={current.globals} steps={current.steps} result={rc} scaleTotal={sharedScale} />
      </div>
      <h2>Lead time ladder — future state (same scale as current)</h2>
      <div className="diagram-wrap">
        <Timeline globals={future.globals} steps={future.steps} result={rf} scaleTotal={sharedScale} />
      </div>
    </>
  );
}
