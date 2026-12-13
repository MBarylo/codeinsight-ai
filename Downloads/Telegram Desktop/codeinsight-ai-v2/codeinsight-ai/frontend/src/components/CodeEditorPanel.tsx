import React, { useRef } from 'react';
import { Play, Trash2, Copy, Check, FileCode2, Loader2 } from 'lucide-react';

interface CodeEditorPanelProps {
  code: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  code,
  onChange,
  onAnalyze,
  isAnalyzing,
}) => {
  const [copied, setCopied] = React.useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const lines = code ? code.split('\n') : [''];

  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.substring(0, start) + '  ' + code.substring(end);
      onChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (code.trim() && !isAnalyzing) {
        onAnalyze();
      }
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="flex flex-col bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl min-h-[540px] lg:h-[calc(100vh-7.5rem)]">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <FileCode2 className="w-4 h-4 text-indigo-400" />
          <span>Вихідний код</span>
          <span className="text-xs text-slate-500 font-normal hidden sm:inline">
            ({lines.length} рядк.)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!code}
            title="Скопіювати код"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Скопійовано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Копіювати</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChange('')}
            disabled={!code || isAnalyzing}
            title="Очистити поле"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Очистити</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="relative flex-1 flex overflow-hidden bg-[#0b101b] font-mono text-sm">
        {/* Line numbers */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-4 px-3 text-right text-slate-600 bg-slate-950/60 border-r border-slate-800/70 overflow-hidden leading-6 min-w-[3rem]"
        >
          {lines.map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          placeholder="Вставте код..."
          className="flex-1 w-full h-full p-4 bg-transparent text-slate-100 placeholder-slate-500 resize-none focus:outline-none leading-6 overflow-auto"
        />
      </div>

      {/* Footer / Action Bar */}
      <div className="px-4 py-3 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500 hidden sm:inline">
          Підказка: натисніть <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300">Ctrl + Enter</kbd> для швидкого запуску
        </span>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={!code.trim() || isAnalyzing}
          className="ml-auto w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium text-sm shadow-lg shadow-indigo-600/20 disabled:shadow-none transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Аналізуємо код...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Аналізувати код</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
