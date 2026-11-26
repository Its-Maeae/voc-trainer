// src/components/ui/Notification.tsx
'use client';
import { CheckCircle, XCircle, Info } from 'lucide-react';

interface Props {
  message: string;
  type: 'success' | 'error' | 'info';
}

const icons = { success: CheckCircle, error: XCircle, info: Info };
const colors = {
  success: 'var(--success)',
  error: 'var(--error)',
  info: 'var(--accent-primary)',
};

export function Notification({ message, type }: Props) {
  const Icon = icons[type];
  return (
    <div
      className="fixed bottom-6 right-6 z-50 bounce-in flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl"
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${colors[type]}`,
        color: 'var(--text-primary)',
        maxWidth: 320,
      }}
    >
      <Icon size={18} style={{ color: colors[type], flexShrink: 0 }} />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
