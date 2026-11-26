// src/app/sets/page.tsx
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { VocabSet } from '@/types';
import { Plus, Zap, Edit, Trash2, Download } from 'lucide-react';
import { useAppStore } from '@/store';

export default function SetsPage() {
  const [sets, setSets] = useState<VocabSet[]>([]);
  const [loading, setLoading] = useState(true);
  const { setNotification } = useAppStore();

  const loadSets = () => {
    fetch('/api/sets').then(r => r.json()).then(d => { setSets(d); setLoading(false); });
  };

  useEffect(() => { loadSets(); }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Set "${name}" wirklich löschen?`)) return;
    await fetch(`/api/sets/${id}`, { method: 'DELETE' });
    setNotification({ message: `"${name}" gelöscht`, type: 'info' });
    loadSets();
  };

  const handleExport = async (set: VocabSet) => {
    const res = await fetch(`/api/sets/${set.id}`);
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${set.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Vokabelsets</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{sets.length} Sets verfügbar</p>
        </div>
        <Link
          href="/sets/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}
        >
          <Plus size={16} /> Neues Set
        </Link>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="card p-5 h-40 animate-pulse" />)}
        </div>
      ) : sets.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="font-display text-lg font-semibold mb-2">Noch keine Sets vorhanden</p>
          <Link href="/sets/new" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-medium mt-4"
            style={{ background: 'var(--accent-primary)' }}>
            <Plus size={16} /> Erstes Set erstellen
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {sets.map(set => (
            <div key={set.id} className="card p-5 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                  style={{ background: set.color }}>{set.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-base truncate">{set.name}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {set._count?.words} Wörter · {set.sourceLanguage} → {set.targetLanguage}
                  </p>
                  {set.description && (
                    <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--text-secondary)' }}>{set.description}</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                <Link href={`/train/${set.id}`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-white hover:opacity-90"
                  style={{ background: 'var(--accent-primary)' }}>
                  <Zap size={13} /> Trainieren
                </Link>
                <Link href={`/sets/${set.id}`}
                  className="px-3 py-2 rounded-lg text-xs hover:opacity-80 transition-opacity"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                  <Edit size={13} />
                </Link>
                <button onClick={() => handleExport(set)}
                  className="px-3 py-2 rounded-lg text-xs hover:opacity-80 transition-opacity"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                  <Download size={13} />
                </button>
                <button onClick={() => handleDelete(set.id, set.name)}
                  className="px-3 py-2 rounded-lg text-xs hover:opacity-80 transition-opacity"
                  style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--error)', border: '1px solid rgba(248,113,113,0.3)' }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
