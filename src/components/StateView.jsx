import React, { useMemo, useState } from 'react';
import { defaultGlobals, newStep, sampleState, calculate, buildAnalysis, fmt, autoWip } from '../calc.js';
import StepEditor from './StepEditor.jsx';
import VSMDiagram from './VSMDiagram.jsx';
import Timeline from './Timeline.jsx';
import CalcTable from './CalcTable.jsx';

function Kpi({ label, value, cls = '' }) {
  return (
    <div className={`kpi ${cls}`}>
      <div className="t">{label}</div>
      <div className="v">{value}</div>
    </div>
  );
}

// Editor + results for one state (current or future). `value` = { globals, steps }.
export default function StateView({ label, value, onChange }) {
  const { globals, steps } = value;
  const [selected, setSelected] = useState(steps.length ? 0 : -1);

  const result = useMemo(() => calculate(globals, steps), [globals, steps]);
  const analysis = useMemo(() => buildAnalysis(globals, steps, result), [globals, steps, result]);
  const bn = result.bottleneckIdx >= 0 ? result.rows[result.bottleneckIdx] : null;

  const set = (patch) => onChange({ ...value, ...patch });
  const setGlobal = (key, val) => set({ globals: { ...globals, [key]: val } });
  const setSteps = (next) => set({ steps: next });
  const setStepField = (key, val) => setSteps(steps.map((s, i) => (i === selected ? { ...s, [key]: val } : s)));

  const addStep = () => {
    setSteps([...steps, newStep(steps.length)]);
    setSelected(steps.length);
  };
  const deleteStep = () => {
    if (selected < 0) return;
    const next = steps.filter((_, i) => i !== selected);
    setSteps(next);
    setSelected(Math.min(selected, next.length - 1));
  };
  const moveStep = (dir) => {
    const j = selected + dir;
    if (selected < 0 || j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[selected], next[j]] = [next[j], next[selected]];
    setSteps(next);
    setSelected(j);
  };
  const loadSample = () => {
    if (!window.confirm(`Replace the ${label.toLowerCase()} parameters and steps with the sample data?`)) return;
    const s = sampleState();
    set({ globals: { ...defaultGlobals(), ...s.globals }, steps: s.steps });
    setSelected(0);
  };

  return (
    <>
      <div className="state-toolbar">
        <span className="muted">Editing <b>{label}</b></span>
        <button className="secondary small" onClick={loadSample}>Load sample into this state</button>
      </div>
      <main>
        <section className="panel">
          <h2>1. Global parameters</h2>
          <div className="row">
            <div>
              <label>Customer demand (units / day)</label>
              <input type="number" value={globals.demand} onChange={(e) => setGlobal('demand', +e.target.value)} />
            </div>
            <div>
              <label>Available time (min / shift)</label>
              <input type="number" value={globals.availTime} onChange={(e) => setGlobal('availTime', +e.target.value)} />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Shifts per day</label>
              <input type="number" min="1" value={globals.shifts} onChange={(e) => setGlobal('shifts', Math.max(1, +e.target.value))} />
            </div>
            <div>
              <label>Days per month (for inventory)</label>
              <input type="number" value={globals.daysMonth} onChange={(e) => setGlobal('daysMonth', +e.target.value)} />
            </div>
          </div>
          <div className="row">
            <div>
              <label>Value stream / report title</label>
              <input type="text" value={globals.vsName} onChange={(e) => setGlobal('vsName', e.target.value)} />
            </div>
            <div>
              <label>Unit cost (currency / unit)</label>
              <input type="number" step="0.01" value={globals.unitCost} onChange={(e) => setGlobal('unitCost', +e.target.value)} />
            </div>
          </div>

          <h2 style={{ marginTop: 16 }}>2. Process steps</h2>
          <div className="steps-list">
            {steps.length === 0 && <div className="step-item muted">No steps yet. Click "+ Add step".</div>}
            {steps.map((s, i) => (
              <div key={i} className={`step-item ${i === selected ? 'sel' : ''}`} onClick={() => setSelected(i)}>
                <span>{i + 1}. {s.name}</span>
                <span className={`tag ${s.va ? 'va' : 'nva'}`}>{s.va ? 'Value-added' : 'Non-VA'}</span>
              </div>
            ))}
          </div>
          <div className="btn-bar">
            <button onClick={addStep}>+ Add step</button>
            <button className="secondary" onClick={() => moveStep(-1)}>↑ Move up</button>
            <button className="secondary" onClick={() => moveStep(1)}>↓ Move down</button>
            <button className="danger" onClick={deleteStep}>Delete</button>
          </div>

          <StepEditor
            step={steps[selected]}
            index={selected}
            onChange={setStepField}
            autoWip={selected >= 0 ? autoWip(steps, selected) : 0}
          />
        </section>

        <section>
          <div className="kpis">
            <Kpi label="Takt time (s)" value={fmt(result.taktSec, 1)} />
            <Kpi label="Total lead time (s/unit)" value={fmt(result.totalLTsec, 0)} />
            <Kpi label="Total lead time (h)" value={fmt(result.totalLTsec / 3600, 2)} />
            <Kpi label="Value-added time (s)" value={fmt(result.vaTime, 1)} />
            <Kpi
              label="Process cycle efficiency"
              value={fmt(result.pce, 2) + ' %'}
              cls={result.pce >= 25 ? 'good' : result.pce >= 10 ? 'warn' : 'bad'}
            />
            <Kpi label="Total WIP (units)" value={fmt(result.totalWIP, 0)} cls={result.totalWIP > 0 ? 'warn' : 'good'} />
            <Kpi label="Bottleneck" value={bn ? bn.name : '-'} cls="warn" />
            <Kpi
              label="Bottleneck capacity (units/day)"
              value={bn ? fmt(result.minCap, 0) : '-'}
              cls={bn && result.minCap >= globals.demand ? 'good' : 'bad'}
            />
            <Kpi
              label="Output per day (units)"
              value={fmt(result.output, 0)}
              cls={result.output >= globals.demand ? 'good' : 'warn'}
            />
            <Kpi label="Productivity (units / labour-h)" value={fmt(result.prodPerLabourHour, 2)} />
            <Kpi label="Labour cost / unit" value={fmt(result.laborCostUnit, 2)} />
          </div>

          <h2>3. Value stream map ({label})</h2>
          <div className="diagram-wrap"><VSMDiagram globals={globals} steps={steps} result={result} /></div>

          <h2>4. Timeline (lead time ladder)</h2>
          <div className="diagram-wrap"><Timeline globals={globals} steps={steps} result={result} /></div>

          <h2>5. Calculation table</h2>
          <div className="panel" style={{ marginBottom: 14 }}><CalcTable result={result} /></div>

          <h2>6. Analysis &amp; kaizen opportunities</h2>
          <div className="panel notes">
            <ul>
              {analysis.map((n, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: n }} />
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
