// src/app/sets/[id]/page.tsx
'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { VocabSet, Word } from '@/types';
import { ArrowLeft, Plus, Trash2, Save, Zap, Download, Upload, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/store';

const EXAMPLE_SENTENCES: Record<string, string[]> = {
  default: ['Das Wort {word} bedeutet {translation}.', 'Kannst du {word} in einem Satz verwenden?'],
};

function mockGenerateExample(word: string, translation: string): string {
  return `The word "${word}" translates to "${translation}" and is commonly used in everyday conversation.`;
}

export default function SetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { setNotification } = useAppStore();

  const [set, setSet] = useState<VocabSet | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [editingSet, setEditingSet] = useState(false);
  const [setForm, setSetForm] = useState({ name: '', description: '', sourceLanguage: '', targetLanguage: '', color: '' });
  const [newWord, setNewWord] = useState({ word: '', translation: '', example: '', category: '', difficulty: 1 });
  const [saving, setSaving] = useState(false);
  const [generatingExample, setGeneratingExample] = useState<string | null>(null);

  const loadData = () => {
    fetch(`/api/sets/${id}`).then(r => r.json()).then(data => {
      setSet(data);
      setWords(data.words ?? []);
      setSetForm({
        name: data.name, description: data.description ?? '',
        sourceLanguage: data.sourceLanguage, targetLanguage: data.targetLanguage, color: data.color,
      });
    });
  };

  useEffect(() => { loadData(); }, [id]);

  const handleAddWord = async () => {
    if (!newWord.word.trim() || !newWord.translation.trim()) return;
    const res = await fetch(`/api/sets/${id}/words`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newWord),
    });
    const created = await res.json();
    setWords(prev => [...prev, created]);
    setNewWord({ word: '', translation: '', example: '', category: '', difficulty: 1 });
    setNotification({ message: 'Wort hinzugefügt!', type: 'success' });
  };

  const handleDeleteWord = async (wordId: string) => {
    await fetch(`/api/words/${wordId}`, { method: 'DELETE' });
    setWords(prev => prev.filter(w => w.id !== wordId));
  };

  const handleSaveSet = async () => {
    setSaving(true);
    await fetch(`/api/sets/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(setForm),
    });
    setNotification({ message: 'Gespeichert!', type: 'success' });
    setEditingSet(false);
    setSaving(false);
    loadData();
  };

  const handleExport = async () => {
    const data = { ...set, words };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${set?.name.replace(/\s+/g, '_')}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateExample = (wordId: string, word: string, translation: string) => {
    setGeneratingExample(wordId);
    setTimeout(() => {
      const example = mockGenerateExample(word, translation);
      setWords(prev => prev.map(w => w.id === wordId ? { ...w, example } : w));
      fetch(`/api/words/${wordId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ example }),
      });
      setGeneratingExample(null);
      setNotification({ message: 'Beispielsatz generiert!', type: 'success' });
    }, 800);
  };

  if (!set) return <div className="max-w-3xl mx-auto px-4 py-8"><div className="card p-8 animate-pulse h-64" /></div>;

  const masteryAvg = words.length > 0
    ? Math.round(words.reduce((s, w) => s + (w.progress?.masteryLevel ?? 0), 0) / words.length * 20)
    : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/sets" className="flex items-center gap-2 text-sm mb-6 hover:opacity-70"
        style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft size={16} /> Alle Sets
      </Link>

      {/* Set header */}
      <div className="card p-5 mb-4">
        {editingSet ? (
          <div className="flex flex-col gap-3">
            <input value={setForm.name} onChange={e => setSetForm(f => ({ ...f, name: e.target.value }))}
              className="px-4 py-3 rounded-xl outline-none font-display text-xl font-bold"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
            <input value={setForm.description} onChange={e => setSetForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Beschreibung" className="px-4 py-3 rounded-xl outline-none text-sm"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
            <div className="flex gap-2">
              <button onClick={handleSaveSet} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ background: 'var(--accent-primary)' }}>
                <Save size={14} /> {saving ? 'Speichern…' : 'Speichern'}
              </button>
              <button onClick={() => setEditingSet(false)} className="px-4 py-2 rounded-xl text-sm"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>Abbrechen</button>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl"
              style={{ background: set.color }}>{set.name[0]}</div>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-2xl font-bold">{set.name}</h1>
              {set.description && <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{set.description}</p>}
              <div className="flex flex-wrap gap-3 mt-2">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{words.length} Wörter</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{set.sourceLanguage} → {set.targetLanguage}</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Fortschritt: {masteryAvg}%</span>
              </div>
              {words.length > 0 && (
                <div className="progress-bar mt-2">
                  <div className="progress-bar-fill" style={{ width: `${masteryAvg}%`, background: 'var(--success)' }} />
                </div>
              )}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button onClick={() => setEditingSet(true)} className="px-3 py-2 rounded-lg text-xs hover:opacity-80"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                Bearbeiten
              </button>
              <button onClick={handleExport} className="px-3 py-2 rounded-lg text-xs hover:opacity-80"
                style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                <Download size={13} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mb-6">
        <Link href={`/train/${id}`}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}>
          <Zap size={15} /> Trainieren
        </Link>
      </div>

      {/* Add word */}
      <div className="card p-5 mb-4">
        <h2 className="font-display text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>WORT HINZUFÜGEN</h2>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <input placeholder="Wort*" value={newWord.word} onChange={e => setNewWord(p => ({ ...p, word: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleAddWord()}
            className="px-3 py-2 rounded-lg outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <input placeholder="Übersetzung*" value={newWord.translation} onChange={e => setNewWord(p => ({ ...p, translation: e.target.value }))}
            onKeyDown={e => e.key === 'Enter' && handleAddWord()}
            className="px-3 py-2 rounded-lg outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <input placeholder="Beispielsatz (optional)" value={newWord.example} onChange={e => setNewWord(p => ({ ...p, example: e.target.value }))}
            className="px-3 py-2 rounded-lg outline-none text-sm col-span-2"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <input placeholder="Kategorie (optional)" value={newWord.category} onChange={e => setNewWord(p => ({ ...p, category: e.target.value }))}
            className="px-3 py-2 rounded-lg outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <select value={newWord.difficulty} onChange={e => setNewWord(p => ({ ...p, difficulty: Number(e.target.value) }))}
            className="px-3 py-2 rounded-lg outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>Schwierigkeit {n}</option>)}
          </select>
        </div>
        <button onClick={handleAddWord} disabled={!newWord.word.trim() || !newWord.translation.trim()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-40 hover:opacity-90"
          style={{ background: 'var(--accent-primary)' }}>
          <Plus size={14} /> Hinzufügen
        </button>
      </div>

      {/* Word list */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-display text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            WÖRTER ({words.length})
          </h2>
        </div>
        {words.length === 0 ? (
          <div className="p-8 text-center" style={{ color: 'var(--text-muted)' }}>
            Noch keine Wörter. Füge oben dein erstes Wort hinzu.
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {words.map((word) => (
              <div key={word.id} className="px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-medium text-sm">{word.word}</span>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>→</span>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{word.translation}</span>
                    {word.category && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-secondary)', color: 'var(--text-muted)' }}>
                        {word.category}
                      </span>
                    )}
                    {word.progress && (
                      <div className="flex gap-0.5">
                        {Array.from({length:5}).map((_,i) => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full"
                            style={{ background: i < (word.progress?.masteryLevel ?? 0) ? 'var(--success)' : 'var(--border)' }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  {word.example && <p className="text-xs mt-0.5 italic" style={{ color: 'var(--text-muted)' }}>{word.example}</p>}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!word.example && (
                    <button onClick={() => handleGenerateExample(word.id, word.word, word.translation)}
                      disabled={generatingExample === word.id}
                      className="p-1.5 rounded hover:opacity-80"
                      style={{ color: 'var(--accent-primary)' }} title="KI-Beispielsatz generieren">
                      <Sparkles size={13} />
                    </button>
                  )}
                  <button onClick={() => handleDeleteWord(word.id)}
                    className="p-1.5 rounded hover:opacity-80"
                    style={{ color: 'var(--error)' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
