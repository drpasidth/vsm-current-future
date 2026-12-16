import React, { useEffect, useState } from 'react';
import { toCSV, calculate } from '../calc.js';
import { download, safeFileName } from '../storage.js';
import StateView from './StateView.jsx';
import Comparison from './Comparison.jsx';
import Terminology from './Terminology.jsx';

// Only the editable fields count as "the project data" for dirty checking
const dataOf = (p) => JSON.stringify({ name: p.name, current: p.current, future: p.future });

const TABS = [
  { key: 'current', label: 'Current state' },
  { key: 'future', label: 'Future state' },
  { key: 'compare', label: 'Comparison' },
  { key: 'terms', label: 'Terminology' },
];

export default function ProjectEditor({ project, onSave, onBack }) {
  const [draft, setDraft] = useState(() => ({
    name: project.name,
    current: project.current,
    future: project.future,
  }));
  const [tab, setTab] = useState('current');
  const [baseline, setBaseline] = useState(() => dataOf(project));
  const dirty = dataOf(draft) !== baseline;

  const save = () => {
    onSave(draft);
    setBaseline(dataOf(draft));
  };

  // Ctrl+S to save
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  // Warn when closing the tab with unsaved changes
  useEffect(() => {
    const h = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const goBack = () => {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return;
    onBack();
  };

  const setState = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));

  const exportJSON = () =>
    download(
      `${safeFileName(draft.name)}.vsm.json`,
      JSON.stringify({ type: 'vsm-project', name: draft.name, current: draft.current, future: draft.future }, null, 2),
      'application/json'
    );

  const exportCSV = () => {
    const rc = calculate(draft.current.globals, draft.current.steps);
    const rf = calculate(draft.future.globals, draft.future.steps);
    download(
      `${safeFileName(draft.name)}-current.csv`,
      toCSV(rc),
      'text/csv'
    );
    download(`${safeFileName(draft.name)}-future.csv`, toCSV(rf), 'text/csv');
  };

  return (
    <>
      <header>
        <div className="title-group">
          <button className="secondary" onClick={goBack}>← Projects</button>
          <input
            className="project-name"
            type="text"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
          <span className={`dirty ${dirty ? 'on' : ''}`}>{dirty ? '● Unsaved changes' : 'Saved'}</span>
        </div>
        <div className="actions">
          <button onClick={save} disabled={!dirty}>Save</button>
          <button className="secondary" onClick={exportJSON}>Export JSON</button>
          <button className="secondary" onClick={exportCSV}>Export CSV</button>
          <button className="secondary" onClick={() => window.print()}>Print</button>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'current' && (
        <StateView key="current" label="Current state" value={draft.current} onChange={setState('current')} />
      )}
      {tab === 'future' && (
        <StateView key="future" label="Future state" value={draft.future} onChange={setState('future')} />
      )}
      {tab === 'terms' && <Terminology />}
      {tab === 'compare' && (
        <main className="compare-main">
          <section style={{ gridColumn: '1 / -1' }}>
            <Comparison current={draft.current} future={draft.future} />
          </section>
        </main>
      )}
    </>
  );
}
