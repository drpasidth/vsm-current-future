import React from 'react';

const num = (v) => (isFinite(parseFloat(v)) ? parseFloat(v) : 0);

function Field({ label, type = 'number', step = 'any', min, value, onChange }) {
  return (
    <div>
      <label>{label}</label>
      <input
        type={type}
        step={step}
        min={min}
        value={value}
        onChange={(e) => onChange(type === 'number' ? num(e.target.value) : e.target.value)}
      />
    </div>
  );
}

export default function StepEditor({ step, index, onChange, autoWip = 0 }) {
  if (!step) return <p className="muted">Select a step above to edit its parameters.</p>;

  return (
    <div>
      <h3>Step {index + 1} parameters</h3>
      <label>Step name</label>
      <input type="text" value={step.name} onChange={(e) => onChange('name', e.target.value)} />

      <div className="row">
        <div>
          <label>Value-added?</label>
          <select value={step.va ? 'yes' : 'no'} onChange={(e) => onChange('va', e.target.value === 'yes')}>
            <option value="yes">Yes (value-added)</option>
            <option value="no">No (non-value-added)</option>
          </select>
        </div>
        <Field label="Cycle time C/T (s / unit)" value={step.ct} onChange={(v) => onChange('ct', v)} />
      </div>

      <div className="row3">
        <Field label="Changeover (min)" value={step.cot} onChange={(v) => onChange('cot', v)} />
        <Field label="Batch size (units)" step="1" min="1" value={step.batch} onChange={(v) => onChange('batch', v)} />
        <Field label="Uptime (%)" value={step.uptime} onChange={(v) => onChange('uptime', v)} />
      </div>

      <div className="row3">
        <Field label="Operators" value={step.operators} onChange={(v) => onChange('operators', v)} />
        <Field label="Labor rate (/h)" value={step.laborRate} onChange={(v) => onChange('laborRate', v)} />
        <Field label="Scrap / rework (%)" value={step.defects} onChange={(v) => onChange('defects', v)} />
      </div>

      <label>WIP / inventory waiting before this step</label>
      <select value={step.wipMode || 'manual'} onChange={(e) => onChange('wipMode', e.target.value)}>
        <option value="auto">Auto (calculated from upstream batch)</option>
        <option value="manual">Manual (enter units)</option>
      </select>
      {(step.wipMode || 'manual') === 'auto' ? (
        <input type="number" value={autoWip} disabled />
      ) : (
        <input type="number" step="1" value={step.wip} onChange={(e) => onChange('wip', num(e.target.value))} />
      )}
      <div className="muted">Units waiting before this step.</div>
    </div>
  );
}
