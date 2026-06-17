'use kinetics'; // Wait, in Next.js 15, we use 'use client' for client components. Let's make sure it is 'use client'
'use client';

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Detectar tema inicial
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-muted-background hover:bg-border transition-colors duration-200 text-foreground"
      aria-label="Alternar modo de color"
    >
      {theme === 'light' ? (
        <Moon className="w-5 h-5 text-muted hover:text-foreground transition-colors" />
      ) : (
        <Sun className="w-5 h-5 text-accent hover:text-foreground transition-colors" />
      )}
    </button>
  );
}
