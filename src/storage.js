// Project library persistence (localStorage) and file helpers.
import { defaultGlobals, sampleState } from './calc.js';

export const LIBRARY_KEY = 'vsm-projects-v2';
const LEGACY_KEY = 'vsm-builder-react-v1';

export const newId = () =>
  globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : 'p' + Date.now() + Math.random().toString(36).slice(2);

const clone = (o) => JSON.parse(JSON.stringify(o));

// Normalise any project-like object into { current: {globals, steps}, future: {globals, steps} }.
// Accepts the new shape, the v2 shape ({globals, steps}) and the single-project legacy shape.
export function normalizeStates(data = {}) {
  const toState = (s = {}) => ({ globals: { ...defaultGlobals(), ...(s.globals || {}) }, steps: Array.isArray(s.steps) ? s.steps : [] });
  if (data.current) {
    return { current: toState(data.current), future: data.future ? toState(data.future) : toState(data.current) };
  }
  const cur = toState({ globals: data.globals, steps: data.steps });
  return { current: cur, future: clone(cur) };
}

export function makeProject(name, data) {
  const now = new Date().toISOString();
  return { id: newId(), name, createdAt: now, updatedAt: now, ...normalizeStates(data) };
}

export function loadLibrary() {
  try {
    const lib = JSON.parse(localStorage.getItem(LIBRARY_KEY));
    if (lib && Array.isArray(lib.projects)) {
      return { projects: lib.projects.map((p) => ({ ...p, ...normalizeStates(p) })) };
    }
  } catch (e) {
    /* fall through */
  }
  // First run: migrate legacy single-project data, or create a sample project
  const projects = [];
  try {
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
    if (legacy && legacy.globals) projects.push(makeProject('Imported project', legacy));
  } catch (e) {
    /* ignore */
  }
  if (!projects.length) projects.push(makeProject('Sample: Metal parts line', sampleState()));
  return { projects };
}

export function saveLibrary(lib) {
  localStorage.setItem(LIBRARY_KEY, JSON.stringify(lib));
}

export function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function safeFileName(s) {
  return (s || 'project').replace(/[^\w-]+/g, '_');
}
