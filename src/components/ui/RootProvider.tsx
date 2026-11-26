// src/components/ui/RootProvider.tsx
'use client';
import { useEffect } from 'react';
import { useAppStore } from '@/store';
import { Notification } from './Notification';
import { Navbar } from './Navbar';

export function RootProvider({ children }: { children: React.ReactNode }) {
  const { darkMode, notification } = useAppStore();

  useEffect(() => {
    document.documentElement.classList.toggle('light', !darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      {notification && <Notification {...notification} />}
    </div>
  );
}
