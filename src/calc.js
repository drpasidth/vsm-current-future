// Pure VSM calculation logic (no React). Same formulas as the original app.

export const STORAGE_KEY = 'vsm-builder-react-v1';

export const defaultGlobals = () => ({
  vsName: 'Product family A',
  demand: 400, // units per day
  availTime: 480, // min per shift
  shifts: 1,
  daysMonth: 22,
  unitCost: 0,
});

// Auto WIP before a step = the upstream step's transfer batch (units waiting to be moved).
// The first step has no upstream queue.
export function autoWip(steps, i) {
  if (i <= 0 || !steps[i - 1]) return 0;
  return Math.max(1, steps[i - 1].batch || 1);
}

export const newStep = (i = 0) => ({
  wipMode: 'auto', // 'auto' = calculated from upstream batch, 'manual' = use wip value
  name: 'Process ' + (i + 1),
  va: true,
  ct: 30, // cycle time (s / unit)
  cot: 0, // changeover (min)
  batch: 1, // batch size (units)
  uptime: 95, // %
  operators: 1,
  laborRate: 0, // currency / hour
  wip: 0, // units waiting before this step
  defects: 0, // % scrap / rework
});

export const sampleState = () => ({
  globals: { vsName: 'Sample: Metal parts line', demand: 400, availTime: 480, shifts: 1, daysMonth: 22, unitCost: 12.5 },
  steps: [
    { name: 'Cutting', va: true, ct: 25, cot: 20, batch: 50, uptime: 90, operators: 1, laborRate: 20, wip: 600, defects: 1 },
    { name: 'Welding', va: true, ct: 60, cot: 5, batch: 20, uptime: 85, operators: 2, laborRate: 20, wip: 300, defects: 3 },
    { name: 'Waiting for inspection', va: false, ct: 0, cot: 0, batch: 1, uptime: 100, operators: 0, laborRate: 0, wip: 0, defects: 0 },
    { name: 'Painting', va: true, ct: 45, cot: 10, batch: 40, uptime: 92, operators: 1, laborRate: 22, wip: 500, defects: 2 },
    { name: 'Inspection & packing', va: true, ct: 30, cot: 0, batch: 1, uptime: 98, operators: 2, laborRate: 18, wip: 150, defects: 0.5 },
  ],
});

export function calculate(globals, steps) {
  const g = globals;
  const availSec = g.availTime * 60 * g.shifts; // available seconds / day
  const taktSec = g.demand > 0 ? availSec / g.demand : 0;
  const dailyLabourHoursPerOp = (g.availTime * g.shifts) / 60;

  const rows = steps.map((s, i) => {
    const wip = s.wipMode === 'auto' ? autoWip(steps, i) : s.wip;
    const yieldPct = Math.max(0, 1 - s.defects / 100);
    const batch = Math.max(1, s.batch);
    const effCT = s.ct + (s.cot * 60) / batch; // incl. changeover share
    const upt = Math.max(0.0001, s.uptime / 100);
    const rawCap = effCT > 0 ? (availSec * upt) / effCT : 0;
    const capacity = rawCap * yieldPct; // good-part capacity
    const util = capacity > 0 ? g.demand / capacity : Infinity;
    const waitDays = g.demand > 0 ? wip / g.demand : 0;
    const laborCostUnit = g.demand > 0 ? (s.laborRate * s.operators * dailyLabourHoursPerOp) / g.demand : 0;
    return {
      name: s.name,
      va: s.va,
      ct: s.ct,
      cot: s.cot,
      batch,
      effCT,
      uptime: s.uptime,
      operators: s.operators,
      wip,
      wipMode: s.wipMode || 'manual',
      defects: s.defects,
      yieldPct,
      capacity,
      util,
      waitDays,
      laborCostUnit,
      prodTime: s.ct / yieldPct, // processing time corrected for rework
    };
  });

  // Bottleneck = lowest capacity
  let bottleneckIdx = -1;
  let minCap = Infinity;
  rows.forEach((r, i) => {
    if (r.capacity < minCap) {
      minCap = r.capacity;
      bottleneckIdx = i;
    }
  });

  const vaTime = rows.filter((r) => r.va).reduce((a, r) => a + r.ct, 0);
  const processTime = rows.reduce((a, r) => a + r.prodTime, 0);
  // Little's law: lead time = WIP / demand (days), converted to seconds of production time
  const totalWIP = rows.reduce((a, r) => a + r.wip, 0);
  const leadTimeDays = g.demand > 0 ? totalWIP / g.demand : 0;
  const totalLTsec = processTime + leadTimeDays * availSec;
  const pce = totalLTsec > 0 ? (vaTime / totalLTsec) * 100 : 0;

  const totalOps = rows.reduce((a, r) => a + r.operators, 0);
  const labourHoursDay = totalOps * dailyLabourHoursPerOp;
  const prodPerLabourHour = labourHoursDay > 0 ? g.demand / labourHoursDay : 0;
  const laborCostUnit = rows.reduce((a, r) => a + r.laborCostUnit, 0);

  // Output/day: the line can only ship what its bottleneck produces, capped at demand
  const maxOutput = rows.length ? minCap : 0; // max the line can produce per day
  const output = Math.min(g.demand, maxOutput);

  return {
    maxOutput,
    output,
    availSec,
    taktSec,
    rows,
    bottleneckIdx,
    minCap,
    vaTime,
    processTime,
    totalWIP,
    totalLTsec,
    leadTimeDays,
    pce,
    totalOps,
    prodPerLabourHour,
    laborCostUnit,
  };
}

export function buildAnalysis(globals, steps, r) {
  const g = globals;
  if (!steps.length) return ['Add steps to see analysis.'];
  const notes = [];
  notes.push(`Takt time is ${fmt(r.taktSec, 1)} s. Each step should be able to produce at least this rate.`);
  if (r.bottleneckIdx >= 0) {
    const b = r.rows[r.bottleneckIdx];
    notes.push(
      `Bottleneck: ${b.name} with capacity ${fmt(b.capacity, 0)} units/day (${fmt(b.util * 100, 0)}% utilization). Focus kaizen here (SMED, reduce C/T, improve uptime, balance work).`
    );
    if (b.capacity < g.demand)
      notes.push(
        `Capacity shortfall: bottleneck cannot meet demand of ${fmt(g.demand, 0)} units/day. Add shift time, reduce cycle time, or add parallel resources.`
      );
    else notes.push(`Bottleneck capacity covers demand (${fmt((b.capacity / g.demand) * 100, 0)}% of demand).`);
  }
  if (r.pce < 25)
    notes.push(
      `PCE is ${fmt(r.pce, 1)}% (below 25%). Most lead time is waiting/inventory: reduce WIP and batch sizes (pull / one-piece flow).`
    );
  else notes.push(`PCE is ${fmt(r.pce, 1)}%. Good flow; keep reducing waiting time.`);

  r.rows.forEach((x) => {
    if (!x.va)
      notes.push(
        `Non-value-added step ${x.name} (${fmt(x.prodTime, 1)} s): check whether it can be eliminated, combined or simplified.`
      );
    if (x.wip > 0 && g.demand > 0 && x.waitDays > 0.5)
      notes.push(
        `Large inventory before ${x.name}: ${fmt(x.wip, 0)} units = ${fmt(x.waitDays, 2)} days of demand. Apply pull system / kanban.`
      );
    if (x.batch > 1 && x.cot > 0)
      notes.push(
        `${x.name}: changeover adds ${fmt((x.cot * 60) / x.batch, 1)} s per unit. Try SMED or smaller batches.`
      );
    if (x.defects > 0)
      notes.push(`${x.name} has ${fmt(x.defects, 1)}% scrap/rework: quality losses reduce effective capacity.`);
    if (x.uptime < 85) notes.push(`${x.name} uptime ${fmt(x.uptime, 0)}%: apply TPM / autonomous maintenance.`);
  });

  if (r.rows.length > 1) {
    const cts = r.rows.map((x) => x.effCT);
    const maxCt = Math.max(...cts);
    const minCt = Math.min(...cts);
    if (maxCt > 0 && minCt / maxCt < 0.7)
      notes.push(
        `Process balance is uneven (fastest ${fmt(minCt, 1)} s vs slowest ${fmt(maxCt, 1)} s). Balance work content to level flow.`
      );
  }
  if (r.totalOps && g.demand)
    notes.push(`Productivity: ${fmt(r.prodPerLabourHour, 2)} units per labour-hour with ${fmt(r.totalOps, 1)} operators.`);
  return notes;
}

export function fmt(v, d = 1) {
  return isFinite(v)
    ? Number(v).toLocaleString(undefined, { maximumFractionDigits: d, minimumFractionDigits: d })
    : '-';
}

export function toCSV(r) {
  const head = ['Step', 'Value-added', 'CT_s', 'Changeover_min', 'Batch', 'EffCT_s', 'Uptime_pct', 'Yield_pct', 'ProcTime_s', 'Capacity_per_day', 'Utilization_pct', 'WIP_units', 'Wait_days', 'Operators', 'Labour_cost_per_unit'];
  const lines = [head.join(',')];
  r.rows.forEach((x) =>
    lines.push(
      [
        `"${x.name}"`, x.va ? 1 : 0, x.ct, x.cot, x.batch, x.effCT.toFixed(2), x.uptime, (x.yieldPct * 100).toFixed(2),
        x.prodTime.toFixed(2), x.capacity.toFixed(1), (x.util * 100).toFixed(1), x.wip, x.waitDays.toFixed(3),
        x.operators, x.laborCostUnit.toFixed(3),
      ].join(',')
    )
  );
  lines.push('');
  lines.push(
    `Takt_s,${r.taktSec.toFixed(2)}`,
    `Total_lead_time_s,${r.totalLTsec.toFixed(1)}`,
    `VA_time_s,${r.vaTime.toFixed(2)}`,
    `PCE_pct,${r.pce.toFixed(2)}`
  );
  return lines.join('\n');
}
