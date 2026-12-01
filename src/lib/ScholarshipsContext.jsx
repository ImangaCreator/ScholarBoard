import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  SAMPLE_GROUPS, SAMPLE_MATERIALS, SAMPLE_PROFILE, SAMPLE_SCHOLARSHIPS,
} from '../data/sampleScholarships.js';

const KEY = 'scholarboard-data-v1';
const Ctx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      return { ...freshData(), ...d, profile: { ...SAMPLE_PROFILE, ...(d.profile || {}) } };
    }
  } catch {
    /* storage unavailable or corrupt */
  }
  return freshData();
}

export function freshData() {
  return {
    scholarships: structuredClone(SAMPLE_SCHOLARSHIPS),
    groups: structuredClone(SAMPLE_GROUPS),
    materials: structuredClone(SAMPLE_MATERIALS),
    profile: structuredClone(SAMPLE_PROFILE),
    reported: [],
  };
}

export function newId(prefix = 'id') {
  return prefix + Math.random().toString(36).slice(2, 9);
}

export function ScholarshipsProvider({ children }) {
  const [data, setData] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable */
    }
  }, [data]);

  const api = useMemo(() => {
    const set = (fn) => setData((d) => ({ ...d, ...fn(d) }));
    return {
      ...data,
      addScholarship(s) {
        const item = {
          id: newId('s'), name: 'Untitled scholarship', provider: '', amount: 0, deadline: '', status: 'Not started',
          group: '', wordLimit: 0, essay: '', url: '', requirements: [], materialIds: [], notes: '', renewable: false,
          ...s,
        };
        set((d) => ({ scholarships: [...d.scholarships, item] }));
        return item.id;
      },
      updateScholarship(id, patch) {
        set((d) => ({ scholarships: d.scholarships.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
      },
      deleteScholarship(id) {
        set((d) => ({ scholarships: d.scholarships.filter((s) => s.id !== id) }));
      },
      saveGroup(name, patch) {
        set((d) => {
          const exists = d.groups.some((g) => g.name === name);
          const groups = exists
            ? d.groups.map((g) => (g.name === name ? { ...g, ...patch } : g))
            : [...d.groups, { name, prompt: '', master: '', ...patch }];
          // Renaming a group carries its scholarships along.
          const scholarships = patch.name && patch.name !== name
            ? d.scholarships.map((s) => (s.group === name ? { ...s, group: patch.name } : s))
            : d.scholarships;
          return { groups, scholarships };
        });
      },
      deleteGroup(name) {
        set((d) => ({
          groups: d.groups.filter((g) => g.name !== name),
          scholarships: d.scholarships.map((s) => (s.group === name ? { ...s, group: '' } : s)),
        }));
      },
      saveMaterial(m) {
        set((d) => {
          if (!m.id) return { materials: [...d.materials, { ...m, id: newId('m') }] };
          return { materials: d.materials.map((x) => (x.id === m.id ? { ...x, ...m } : x)) };
        });
      },
      deleteMaterial(id) {
        set((d) => ({
          materials: d.materials.filter((m) => m.id !== id),
          scholarships: d.scholarships.map((s) => ({ ...s, materialIds: (s.materialIds || []).filter((x) => x !== id) })),
        }));
      },
      updateProfile(patch) {
        set((d) => ({ profile: { ...d.profile, ...patch } }));
      },
      reportListing(id) {
        set((d) => ({ reported: [...new Set([...(d.reported || []), id])] }));
      },
      replaceAll(next) {
        setData({ ...freshData(), ...next });
      },
    };
  }, [data]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useScholarships() {
  return useContext(Ctx);
}
