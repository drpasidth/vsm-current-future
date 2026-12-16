import React, { useEffect, useState } from 'react';
import { makeProject, loadLibrary, saveLibrary, newId } from './storage.js';
import { sampleState } from './calc.js';
import ProjectList from './components/ProjectList.jsx';
import ProjectEditor from './components/ProjectEditor.jsx';

export default function App() {
  const [lib, setLib] = useState(loadLibrary);
  const [openId, setOpenId] = useState(null);

  useEffect(() => saveLibrary(lib), [lib]);

  const update = (fn) => setLib((l) => ({ ...l, projects: fn(l.projects) }));
  const openProject = openId ? lib.projects.find((p) => p.id === openId) : null;

  const createProject = (name, fromSample) => {
    const data = fromSample ? sampleState() : { globals: {}, steps: [] };
    const p = makeProject(name, data);
    update((ps) => [p, ...ps]);
    setOpenId(p.id);
  };

  const duplicateProject = (id) => {
    const src = lib.projects.find((p) => p.id === id);
    if (!src) return;
    const copy = { ...src, id: newId(), name: src.name + ' (copy)', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    update((ps) => [copy, ...ps]);
  };

  const renameProject = (id) => {
    const p = lib.projects.find((x) => x.id === id);
    const name = window.prompt('Project name', p.name);
    if (!name || !name.trim()) return;
    update((ps) => ps.map((x) => (x.id === id ? { ...x, name: name.trim(), updatedAt: new Date().toISOString() } : x)));
  };

  const deleteProject = (id) => {
    const p = lib.projects.find((x) => x.id === id);
    if (!window.confirm(`Delete project "${p.name}"? This cannot be undone.`)) return;
    update((ps) => ps.filter((x) => x.id !== id));
  };

  const importProject = (obj) => {
    const p = makeProject(obj.name || 'Imported project', obj);
    update((ps) => [p, ...ps]);
  };

  // Saving from the editor updates name, current and future states
  const saveProject = (id, draft) =>
    update((ps) =>
      ps.map((x) =>
        x.id === id
          ? { ...x, name: draft.name, current: draft.current, future: draft.future, updatedAt: new Date().toISOString() }
          : x
      )
    );

  if (openProject) {
    return (
      <ProjectEditor
        key={openProject.id}
        project={openProject}
        onSave={(draft) => saveProject(openProject.id, draft)}
        onBack={() => setOpenId(null)}
      />
    );
  }

  return (
    <>
      <header>
        <div className="title-group">
          <h1>VSM Builder — Projects</h1>
        </div>
      </header>
      <main className="projects-main">
        <ProjectList
          projects={[...lib.projects].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))}
          onOpen={setOpenId}
          onCreate={createProject}
          onDuplicate={duplicateProject}
          onRename={renameProject}
          onDelete={deleteProject}
          onImport={importProject}
        />
      </main>
    </>
  );
}
