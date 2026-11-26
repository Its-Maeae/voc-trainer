// src/app/analytics/page.tsx
'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { de } from 'date-fns/locale';
import { TrendingUp, Target, Flame, Zap, BookOpen, Award } from 'lucide-react';

const MODE_LABELS: Record<string, string> = {
  classic: 'Klassisch', reverse: 'Umgekehrt', multipleChoice: 'Multiple Choice',
  fillBlank: 'Lückentext', typing: 'Tippen', flashcard: 'Karteikarte',
  wordOrder: 'Satzbau', blitz: 'Blitz', matching: 'Zuordnen', spelling: 'Buchstabieren',
};

const MASTERY_COLORS = ['#374151', '#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'];
const MASTERY_LABELS = ['Neu', 'Anfänger', 'Lernend', 'Bekannt', 'Gut', 'Gemeistert'];

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="card p-6 h-64 animate-pulse" />)}
      </div>
    );
  }

  const { dailySessions, hardestWords, modeAccuracy, masteryDistribution, totalWordsLearned, userStats } = data;

  // Build heatmap: last 12 weeks
  const heatmapData: { date: string; value: number }[] = [];
  for (let i = 83; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    const day = dailySessions.find((d: any) => d.date === date);
    heatmapData.push({ date, value: day?.sessions ?? 0 });
  }

  const heatmapMax = Math.max(1, ...heatmapData.map(d => d.value));

  const getHeatColor = (value: number) => {
    if (value === 0) return 'var(--border)';
    const intensity = value / heatmapMax;
    if (intensity < 0.33) return '#4c1d95';
    if (intensity < 0.66) return '#7c3aed';
    return '#a78bfa';
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold mb-2">Analytics</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>Dein Lernfortschritt auf einen Blick</p>

      {/* Stats strip */}
      {userStats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { icon: <Zap size={16} />, label: 'Gesamt XP', value: userStats.totalXP, color: 'var(--gold)' },
            { icon: <Flame size={16} />, label: 'Streak', value: `${userStats.currentStreak} Tage`, color: 'var(--warning)' },
            { icon: <BookOpen size={16} />, label: 'Gemeistert', value: totalWordsLearned, color: 'var(--success)' },
            { icon: <Award size={16} />, label: 'Längster Streak', value: `${userStats.longestStreak}d`, color: 'var(--accent-primary)' },
          ].map(({ icon, label, value, color }) => (
            <div key={label} className="card p-4">
              <div className="flex items-center gap-2 mb-1" style={{ color }}>
                {icon}
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              </div>
              <div className="font-display text-2xl font-bold" style={{ color }}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Activity Chart */}
      <div className="card p-5 mb-4">
        <h2 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
          <TrendingUp size={16} style={{ color: 'var(--accent-primary)' }} /> XP pro Tag (30 Tage)
        </h2>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={dailySessions} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              tickFormatter={(v) => format(new Date(v), 'd.M', { locale: de })}
              interval={4} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
              labelFormatter={(v) => format(new Date(v as string), 'dd. MMM', { locale: de })}
              formatter={(v: any) => [`${v} XP`, '']}
            />
            <Area type="monotone" dataKey="xp" stroke="var(--accent-primary)" strokeWidth={2}
              fill="url(#xpGradient)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Accuracy Chart */}
        <div className="card p-5">
          <h2 className="font-display text-base font-semibold mb-4 flex items-center gap-2">
            <Target size={16} style={{ color: 'var(--success)' }} /> Genauigkeit (%)
          </h2>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={dailySessions.filter((d: any) => d.sessions > 0)} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="accGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--success)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--success)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
                tickFormatter={(v) => format(new Date(v), 'd.M', { locale: de })}
                interval={2} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} hide />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${v}%`, 'Genauigkeit']}
              />
              <Area type="monotone" dataKey="accuracy" stroke="var(--success)" strokeWidth={2} fill="url(#accGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Mastery Pie */}
        <div className="card p-5">
          <h2 className="font-display text-base font-semibold mb-4">Beherrschungs-Level</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={140}>
              <PieChart>
                <Pie data={masteryDistribution} dataKey="count" cx="50%" cy="50%" innerRadius={35} outerRadius={60}>
                  {masteryDistribution.map((entry: any, i: number) => (
                    <Cell key={i} fill={MASTERY_COLORS[entry.level]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                  formatter={(v: any, _: any, props: any) => [`${v} Wörter`, MASTERY_LABELS[props.payload.level]]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 flex flex-col gap-1.5">
              {masteryDistribution.filter((d: any) => d.count > 0).map((d: any) => (
                <div key={d.level} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: MASTERY_COLORS[d.level] }} />
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{MASTERY_LABELS[d.level]}</span>
                  <span className="text-xs ml-auto font-medium">{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mode Accuracy Bar Chart */}
      {modeAccuracy.length > 0 && (
        <div className="card p-5 mb-4">
          <h2 className="font-display text-base font-semibold mb-4">Genauigkeit nach Modus</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={modeAccuracy.map((m: any) => ({ ...m, mode: MODE_LABELS[m.mode] ?? m.mode }))}
              margin={{ top: 5, right: 5, bottom: 20, left: 0 }}>
              <XAxis dataKey="mode" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} angle={-20} textAnchor="end" axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} hide />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${v}%`, 'Genauigkeit']}
              />
              <Bar dataKey="accuracy" radius={[6, 6, 0, 0]}>
                {modeAccuracy.map((_: any, i: number) => (
                  <Cell key={i} fill={`hsl(${245 + i * 18}, 70%, 65%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Activity Heatmap */}
      <div className="card p-5 mb-4">
        <h2 className="font-display text-base font-semibold mb-4">Aktivitäts-Heatmap (12 Wochen)</h2>
        <div className="overflow-x-auto">
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(12, 1fr)', minWidth: 360 }}>
            {Array.from({ length: 12 }).map((_, week) => (
              <div key={week} className="flex flex-col gap-1">
                {heatmapData.slice(week * 7, week * 7 + 7).map((day, i) => (
                  <div
                    key={i}
                    title={`${day.date}: ${day.value} Sessions`}
                    className="heatmap-cell"
                    style={{
                      width: '100%',
                      paddingBottom: '100%',
                      background: getHeatColor(day.value),
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Weniger</span>
            {[0, 1, 2, 3, 4].map(v => (
              <div key={v} className="w-3 h-3 rounded-sm" style={{ background: getHeatColor(v * heatmapMax / 4) }} />
            ))}
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Mehr</span>
          </div>
        </div>
      </div>

      {/* Hardest words */}
      {hardestWords.length > 0 && (
        <div className="card p-5">
          <h2 className="font-display text-base font-semibold mb-4">Schwierigste Wörter</h2>
          <div className="flex flex-col gap-3">
            {hardestWords.map((item: any, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <span className="font-display font-bold text-lg w-6 text-center" style={{ color: 'var(--text-muted)' }}>
                  {i + 1}
                </span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span>{item.word.word} → {item.word.translation}</span>
                    <span style={{ color: item.accuracy < 50 ? 'var(--error)' : 'var(--warning)' }}>
                      {item.accuracy}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{
                      width: `${item.accuracy}%`,
                      background: item.accuracy < 50 ? 'var(--error)' : 'var(--warning)',
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
