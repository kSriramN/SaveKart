import { useSyncExternalStore } from 'react';

export const localOnly = location.hostname.endsWith('.github.io');
const cache = 'savekart.workspace.v1';
const newKey = () => crypto.randomUUID().replaceAll('-', '');
const fresh = () => ({ key: newKey(), revision: null, data: {}, dirty: false });
function load() {
  const raw = localStorage.getItem(cache);
  return raw ? JSON.parse(raw) : fresh();
}

let record = load();
localStorage.setItem(cache, JSON.stringify(record));
let status = 'waiting';
const listeners = new Set();
const notify = () => listeners.forEach(fn => fn());
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
let timer;
let busy = false;

function persist(next) {
  localStorage.setItem(cache, JSON.stringify(next));
  record = next;
  notify();
}

export function useWorkspace() {
  return useSyncExternalStore(subscribe, () => record.data);
}
export function useSyncStatus() {
  return useSyncExternalStore(subscribe, () => status);
}
export function write(update) {
  const latest = load();
  persist({ ...latest, data: { ...latest.data, ...update(latest.data) }, dirty: true });
  status = 'waiting';
  notify();
  schedule(250);
}
export const recoveryKey = () => record.key;

async function request(key, options = {}) {
  const response = await fetch('/.netlify/functions/workspace', {
    ...options, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

export async function restore(key) {
  const remote = await request(key);
  if (!remote.data) throw new Error('Missing workspace');
  persist({ key, revision: remote.revision, data: remote.data, dirty: false });
  schedule(0);
}

function schedule(delay) {
  if (localOnly) return;
  clearTimeout(timer);
  timer = setTimeout(sync, delay);
}

async function sync() {
  if (localOnly || busy) return;
  busy = true;
  let delay = 30000;
  try {
    const before = load();
    if (before.dirty) {
      const remote = await request(before.key, {
        method: 'PUT', body: JSON.stringify({ revision: before.revision, data: before.data })
      });
      const latest = load();
      if (latest.key === before.key && latest.revision === before.revision) {
        const dirty = JSON.stringify(latest.data) !== JSON.stringify(before.data);
        persist({ ...latest, revision: remote.revision, dirty });
        if (dirty) delay = 0;
      }
    } else {
      const remote = await request(before.key);
      const latest = load();
      if (!latest.dirty && latest.key === before.key && remote.data && latest.revision === before.revision) {
        persist({ ...latest, revision: remote.revision, data: remote.data });
      }
      if (latest.dirty) delay = 0;
    }
    status = record.dirty ? 'waiting' : 'saved';
  } catch (error) {
    status = error.message === '409' ? 'conflict' : 'offline';
  } finally {
    busy = false;
    notify();
    schedule(delay);
  }
}

export function startSync() {
  const changed = event => {
    if (event.key === cache) { record = load(); notify(); schedule(250); }
  };
  window.addEventListener('storage', changed);
  window.addEventListener('online', sync);
  schedule(0);
  return () => {
    clearTimeout(timer);
    window.removeEventListener('storage', changed);
    window.removeEventListener('online', sync);
  };
}
export function keepSeparateCopy() {
  persist({ ...record, key: newKey(), revision: null, dirty: true });
  schedule(0);
}
