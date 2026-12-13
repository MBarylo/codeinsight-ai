import React from 'react';
import { Sparkles, Activity } from 'lucide-react';

interface HeaderProps {
  backendOnline: boolean | null;
}

export const Header: React.FC<HeaderProps> = ({ backendOnline }) => {
  return (
    <header className="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur-md sticky top-0 z-20">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">
                CodeInsight <span className="text-indigo-400">AI</span>
              </h1>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                Beta
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Аналіз, виявлення багів, рефакторинг та генерація тестів
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              backendOnline === true
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                : backendOnline === false
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              {backendOnline === true
                ? 'NestJS API підключено'
                : backendOnline === false
                ? 'Немає з’єднання з API'
                : 'Перевірка API...'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
