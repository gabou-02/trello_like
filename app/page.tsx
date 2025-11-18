"use client";

import { Corps } from "@/components/ui/corps";
import Inbox from "@/components/ui/inbox";
import Board from "@/components/ui/board";
import { useTheme } from "@/lib/theme-context";

export default function Home() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="bg-sky-100 dark:bg-slate-950 py-1.5 min-h-screen">
      <header className="bg-linear-to-br from-sky-200 to-pink-200 shadow-lg dark:from-slate-800 dark:to-slate-600 rounded-xl mx-3 dark:text-white" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid rgba(0,0,0,0.08)'
        }}>
        <div style={{fontWeight: 700, fontSize: '1.125rem'}}>E-todo</div>
        <div style={{display: 'flex', gap: '0.5rem'}}>
          <button 
            className="hover:bg-stone-300 dark:hover:bg-slate-600 transition-colors" 
            aria-label="Toggle theme" 
            title="Toggle theme"
            onClick={toggleTheme}
            style={{
              padding: '0.4rem 0.6rem',
              borderRadius: 6,
              border:'none',
              background:'transparent',
              cursor: 'pointer'
            }}>
            {theme === "light" ? "☽" : "☼︎"}
          </button>
          <button 
            className="hover:bg-stone-300 dark:hover:bg-slate-600 transition-colors"
            aria-label="More" 
            title="More" 
            style={{
              padding: '0.4rem 0.6rem',
              borderRadius: 6,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer'
            }}>⋯</button>
        </div>
      </header>
      <Corps>
        <Inbox />
        <Board />
      </Corps>
    </div>
  );
}
