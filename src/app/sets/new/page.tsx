// src/app/sets/new/page.tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Upload } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/store';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#0ea5e9'];

const LANGUAGE_PAIRS = [
  { source: 'Englisch', target: 'Deutsch' },
  { source: 'Deutsch', target: 'Englisch' },
  { source: 'Englisch', target: 'Französisch' },
  { source: 'Englisch', target: 'Spanisch' },
  { source: 'Englisch', target: 'Japanisch' },
  { source: 'Englisch', target: 'Chinesisch' },
  { source: 'Benutzerdefiniert', target: 'Benutzerdefiniert' },
];

export default function NewSetPage() {
  const router = useRouter();
  const { setNotification } = useAppStore();

  const [form, setForm] = useState({
    name: '',
    description: '',
    sourceLanguage: 'Englisch',
    targetLanguage: 'Deutsch',
    color: COLORS[0],
  });
  const [words, setWords] = useState([{ word: '', translation: '', example: '', category: '', difficulty: 1 }]);
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);

  const addWord = () => setWords(prev => [...prev, { word: '', translation: '', example: '', category: '', difficulty: 1 }]);

  const updateWord = (i: number, field: string, value: string | number) => {
    setWords(prev => prev.map((w, idx) => idx === i ? { ...w, [field]: value } : w));
  };

  const removeWord = (i: number) => setWords(prev => prev.filter((_, idx) => idx !== i));

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        const list = Array.isArray(data) ? data : data.words;
        if (!Array.isArray(list) || list.length === 0) {
          setNotification({ message: 'Keine Wörter in der Datei gefunden', type: 'error' });
          return;
        }
        if (!Array.isArray(data) && data.name) {
          setForm(f => ({ ...f, name: data.name, description: data.description ?? '' }));
        }
        setWords(list.map((w: any) => ({
          word: w.word ?? '', translation: w.translation ?? '',
          example: w.example ?? '', category: w.category ?? '', difficulty: w.difficulty ?? 1,
        })));
        setNotification({ message: `${list.length} Wörter geladen`, type: 'success' });
      } catch {
        setNotification({ message: 'Ungültige JSON-Datei', type: 'error' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setNotification({ message: 'Bitte Namen eingeben', type: 'error' }); return; }
    setSaving(true);
    try {
      const setRes = await fetch('/api/sets', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const newSet = await setRes.json();

      const validWords = words.filter(w => w.word.trim() && w.translation.trim());
      if (validWords.length > 0) {
      const wRes = await fetch(`/api/sets/${newSet.id}/words`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(validWords),
      });
      if (!wRes.ok) {
        const err = await wRes.text();
        console.error('Words POST failed:', wRes.status, err);
        setNotification({ message: `Wörter konnten nicht gespeichert werden (${wRes.status})`, type: 'error' });
        return;
      }
    }

      setNotification({ message: `"${form.name}" erstellt!`, type: 'success' });
      router.push(`/sets/${newSet.id}`);
    } catch {
      setNotification({ message: 'Fehler beim Speichern', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/sets" className="flex items-center gap-2 text-sm mb-6 hover:opacity-70"
        style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft size={16} /> Zurück
      </Link>

      <h1 className="font-display text-2xl font-bold mb-6">Neues Vokabelset</h1>

      {/* Set Info */}
      <div className="card p-5 mb-4">
        <h2 className="font-display text-sm font-semibold mb-4" style={{ color: 'var(--text-secondary)' }}>SET INFORMATIONEN</h2>
        <div className="flex flex-col gap-3">
          <input
            placeholder="Name des Sets*"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />
          <input
            placeholder="Beschreibung (optional)"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            className="w-full px-4 py-3 rounded-xl outline-none text-sm"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
          />

          {/* Language pair */}
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Quellsprache"
              value={form.sourceLanguage}
              onChange={e => setForm(f => ({ ...f, sourceLanguage: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl outline-none text-sm"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
            <input placeholder="Zielsprache"
              value={form.targetLanguage}
              onChange={e => setForm(f => ({ ...f, targetLanguage: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl outline-none text-sm"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            />
          </div>

          {/* Color picker */}
          <div>
            <label className="text-xs mb-2 block" style={{ color: 'var(--text-muted)' }}>Farbe</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className="w-8 h-8 rounded-lg transition-all"
                  style={{
                    background: c,
                    outline: form.color === c ? `3px solid white` : 'none',
                    outlineOffset: 2,
                    transform: form.color === c ? 'scale(1.1)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Words */}
      <div className="card p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
            VOKABELN ({words.filter(w => w.word && w.translation).length} gültig)
          </h2>
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer hover:opacity-80"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            <Upload size={12} /> JSON importieren
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>

        {/* Header row */}
        <div className="grid gap-2 mb-2" style={{ gridTemplateColumns: '1fr 1fr 60px' }}>
          <span className="text-xs px-1" style={{ color: 'var(--text-muted)' }}>Wort</span>
          <span className="text-xs px-1" style={{ color: 'var(--text-muted)' }}>Übersetzung</span>
          <span className="text-xs px-1" style={{ color: 'var(--text-muted)' }}>Schwer.</span>
        </div>

        <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
          {words.map((word, i) => (
            <div key={i} className="grid gap-2 items-start" style={{ gridTemplateColumns: '1fr 1fr 60px 28px' }}>
              <input
                placeholder="Wort"
                value={word.word}
                onChange={e => updateWord(i, 'word', e.target.value)}
                className="px-3 py-2 rounded-lg outline-none text-sm"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
              <input
                placeholder="Übersetzung"
                value={word.translation}
                onChange={e => updateWord(i, 'translation', e.target.value)}
                className="px-3 py-2 rounded-lg outline-none text-sm"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              />
              <select
                value={word.difficulty}
                onChange={e => updateWord(i, 'difficulty', Number(e.target.value))}
                className="px-2 py-2 rounded-lg outline-none text-sm"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
              >
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <button onClick={() => removeWord(i)}
                className="text-lg leading-none hover:opacity-60 transition-opacity"
                style={{ color: 'var(--text-muted)' }}>×</button>
            </div>
          ))}
        </div>

        <button onClick={addWord}
          className="mt-3 flex items-center gap-2 text-sm hover:opacity-80 transition-opacity"
          style={{ color: 'var(--accent-primary)' }}>
          <Plus size={15} /> Wort hinzufügen
        </button>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving || !form.name.trim()}
        className="w-full py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
        style={{ background: 'var(--accent-primary)' }}
      >
        {saving ? 'Wird gespeichert…' : 'Set erstellen'}
      </button>
    </div>
  );
}
