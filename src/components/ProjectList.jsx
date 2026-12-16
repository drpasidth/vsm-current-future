import React, { useRef, useState } from 'react';
import { download, safeFileName } from '../storage.js';

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString() : '-');

export default function ProjectList({ projects, onOpen, onCreate, onDuplicate, onRename, onDelete, onImport }) {
  const [name, setName] = useState('');
  const [fromSample, setFromSample] = useState(false);
  const importRef = useRef(null);

  const create = () => {
    const n = name.trim() || 'Untitled project';
    onCreate(n, fromSample);
    setName('');
  };

  const exportOne = (p) => {
    const { id, ...rest } = p;
    download(`${safeFileName(p.name)}.vsm.json`, JSON.stringify({ type: 'vsm-project', ...rest }, null, 2), 'application/json');
  };

  const importFile = (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        if (!obj.current && !(obj.globals && Array.isArray(obj.steps))) throw new Error('bad');
        onImport(obj);
      } catch (e) {
        alert('Invalid project file.');
      }
    };
    reader.readAsText(file);
    ev.target.value = '';
  };

  return (
    <div className="projects-page">
      <div className="panel">
        <h2>New project</h2>
        <div className="row">
          <div>
            <label>Project name</label>
            <input
              type="text"
              value={name}
              placeholder="e.g. Line 2 — Welding cell"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && create()}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'end', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, margin: 0, paddingBottom: 6 }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={fromSample} onChange={(e) => setFromSample(e.target.checked)} />
              Start from sample steps
            </label>
            <button onClick={create}>Create project</button>
            <button className="secondary" onClick={() => importRef.current.click()}>Import project</button>
            <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }} onChange={importFile} />
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 14 }}>
        <h2>Saved projects ({projects.length})</h2>
        {projects.length === 0 && <p className="muted">No projects yet. Create one above.</p>}
        {projects.length > 0 && (
          <table className="project-table">
            <thead>
              <tr>
                <th className="l">Name</th>
                <th className="l">Value stream</th>
                <th>Steps</th>
                <th className="l">Last saved</th>
                <th className="l">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id}>
                  <td className="l"><b>{p.name}</b></td>
                  <td className="l">{p.current.globals.vsName || '-'}</td>
                  <td>{p.current.steps.length} → {p.future.steps.length}</td>
                  <td className="l">{fmtDate(p.updatedAt)}</td>
                  <td className="l actions-cell">
                    <button className="small" onClick={() => onOpen(p.id)}>Open</button>
                    <button className="small secondary" onClick={() => onRename(p.id)}>Rename</button>
                    <button className="small secondary" onClick={() => onDuplicate(p.id)}>Duplicate</button>
                    <button className="small secondary" onClick={() => exportOne(p)}>Export</button>
                    <button className="small danger" onClick={() => onDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
