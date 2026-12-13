import React, { useState } from 'react';
import {
  BookOpen,
  AlertTriangle,
  Wand2,
  Zap,
  FlaskConical,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Loader2,
  ArrowUpLeft,
  Sparkles,
  Info,
  XCircle,
} from 'lucide-react';
import {
  ActiveTab,
  AnalysisResult,
  ApplyRecommendationsResponse,
} from '../types/analysis';

interface AnalysisOutputPanelProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
  selectedRecIds: string[];
  onToggleRec: (id: string) => void;
  onSelectAllRecs: () => void;
  onApplySelected: () => Promise<void>;
  isApplying: boolean;
  appliedResult: ApplyRecommendationsResponse | null;
  onReplaceEditorCode: (newCode: string) => void;
}

export const AnalysisOutputPanel: React.FC<AnalysisOutputPanelProps> = ({
  result,
  isAnalyzing,
  error,
  selectedRecIds,
  onToggleRec,
  onSelectAllRecs,
  onApplySelected,
  isApplying,
  appliedResult,
  onReplaceEditorCode,
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('explanation');
  const [copiedTests, setCopiedTests] = useState(false);
  const [copiedUpdated, setCopiedUpdated] = useState(false);

  const tabs: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'explanation',
      label: 'Пояснення',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'issues',
      label: 'Помилки',
      icon: <AlertTriangle className="w-4 h-4" />,
      badge: result?.issues.length,
    },
    {
      id: 'recommendations',
      label: 'Рекомендації',
      icon: <Wand2 className="w-4 h-4" />,
      badge: result?.recommendations.length,
    },
    {
      id: 'optimizations',
      label: 'Оптимізація',
      icon: <Zap className="w-4 h-4" />,
      badge: result?.optimizations.length,
    },
    {
      id: 'tests',
      label: 'Тести',
      icon: <FlaskConical className="w-4 h-4" />,
    },
  ];

  const copyText = async (text: string, type: 'tests' | 'updated') => {
    await navigator.clipboard.writeText(text);
    if (type === 'tests') {
      setCopiedTests(true);
      setTimeout(() => setCopiedTests(false), 1800);
    } else {
      setCopiedUpdated(true);
      setTimeout(() => setCopiedUpdated(false), 1800);
    }
  };

  if (isAnalyzing) {
    return (
      <section className="flex flex-col items-center justify-center bg-slate-900/60 border border-slate-800 rounded-2xl p-8 min-h-[540px] lg:h-[calc(100vh-7.5rem)] text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4">
          <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
        </div>
        <h3 className="text-base font-semibold text-white mb-1">
          CodeInsight AI вивчає ваш код
        </h3>
        <p className="text-sm text-slate-400 max-w-md">
          Перевіряємо логіку, шукаємо потенційні вразливості, готуємо рекомендації щодо рефакторингу та приклади тестів...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex flex-col items-center justify-center bg-slate-900/60 border border-rose-500/30 rounded-2xl p-8 min-h-[540px] lg:h-[calc(100vh-7.5rem)] text-center">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center mb-3">
          <XCircle className="w-6 h-6 text-rose-400" />
        </div>
        <h3 className="text-base font-semibold text-rose-200 mb-1">
          Не вдалося виконати аналіз
        </h3>
        <p className="text-sm text-slate-400 max-w-md">{error}</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="flex flex-col items-center justify-center bg-slate-900/60 border border-slate-800 rounded-2xl p-8 min-h-[540px] lg:h-[calc(100vh-7.5rem)] text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-slate-700/70 flex items-center justify-center mb-4">
          <Sparkles className="w-7 h-7 text-indigo-400" />
        </div>
        <h3 className="text-base font-semibold text-slate-200 mb-2">
          Вставте код для початку роботи
        </h3>
        <p className="text-sm text-slate-400 max-w-md leading-relaxed">
          Додайте фрагмент коду в редактор ліворуч та натисніть{' '}
          <span className="text-indigo-400 font-medium">«Аналізувати код»</span>, щоб отримати детальний розбір, пошук помилок, рекомендації та юніт-тести.
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl min-h-[540px] lg:h-[calc(100vh-7.5rem)]">
      {/* Tabs Navigation */}
      <div className="px-3 pt-2.5 border-b border-slate-800 bg-slate-900/90 flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-indigo-500 text-white bg-slate-800/60'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 p-5 overflow-y-auto space-y-5">
        {activeTab === 'explanation' && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20">
              <h3 className="text-sm font-semibold text-indigo-300 mb-2">
                Загальний огляд
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                {result.explanation.summary}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-200 mb-3">
                Покроковий розбір роботи
              </h4>
              <ol className="space-y-2.5">
                {result.explanation.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80"
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-800 text-indigo-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'issues' && (
          <div className="space-y-3">
            {result.issues.length === 0 ? (
              <div className="p-6 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-emerald-200">
                  Критичних помилок не виявлено!
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Перегляньте вкладки «Рекомендації» та «Оптимізація» для подальшого вдосконалення.
                </p>
              </div>
            ) : (
              result.issues.map((issue) => {
                const severityConfig = {
                  critical: {
                    badge: 'Критично',
                    cls: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
                    icon: <XCircle className="w-4 h-4 text-rose-400 shrink-0" />,
                  },
                  warning: {
                    badge: 'Попередження',
                    cls: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
                    icon: (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    ),
                  },
                  info: {
                    badge: 'Зауваження',
                    cls: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
                    icon: <Info className="w-4 h-4 text-sky-400 shrink-0" />,
                  },
                }[issue.severity] || {
                  badge: 'Зауваження',
                  cls: 'bg-slate-800 text-slate-300 border-slate-700',
                  icon: <Info className="w-4 h-4 text-slate-400 shrink-0" />,
                };

                return (
                  <div
                    key={issue.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        {severityConfig.icon}
                        <h4 className="text-sm font-semibold text-white">
                          {issue.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        {issue.lineHint && (
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {issue.lineHint}
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${severityConfig.cls}`}
                        >
                          {severityConfig.badge}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {issue.description}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs text-slate-400">
                Позначте рекомендації, які хочете застосувати до коду:
              </p>
              {result.recommendations.length > 0 && (
                <button
                  type="button"
                  onClick={onSelectAllRecs}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300 transition"
                >
                  {selectedRecIds.length === result.recommendations.length
                    ? 'Зняти виділення'
                    : 'Обрати всі'}
                </button>
              )}
            </div>

            <div className="space-y-3">
              {result.recommendations.map((rec) => {
                const isSelected = selectedRecIds.includes(rec.id);
                return (
                  <div
                    key={rec.id}
                    onClick={() => onToggleRec(rec.id)}
                    className={`p-4 rounded-xl border transition cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-indigo-500/10 border-indigo-500/50'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 text-indigo-400">
                        {isSelected ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-600" />
                        )}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h4 className="text-sm font-semibold text-white">
                            {rec.title}
                          </h4>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {rec.category}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          {rec.description}
                        </p>
                      </div>
                    </div>

                    {rec.suggestedSnippet && (
                      <pre className="ml-8 p-3 rounded-lg bg-[#090d16] border border-slate-800/80 text-xs font-mono text-slate-200 overflow-x-auto">
                        <code>{rec.suggestedSnippet}</code>
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>

            {result.recommendations.length > 0 && (
              <div className="pt-2 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Обрано: <strong className="text-white">{selectedRecIds.length}</strong> з{' '}
                  {result.recommendations.length}
                </span>

                <button
                  type="button"
                  onClick={onApplySelected}
                  disabled={selectedRecIds.length === 0 || isApplying}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs sm:text-sm font-medium transition flex items-center gap-2"
                >
                  {isApplying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Застосовуємо зміни...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Застосувати обрані рекомендації</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {appliedResult && (
              <div className="mt-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-300">
                      Оновлений код готовий
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {appliedResult.appliedSummary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(appliedResult.updatedCode, 'updated')}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition"
                    >
                      {copiedUpdated ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Скопійовано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Копіювати</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onReplaceEditorCode(appliedResult.updatedCode)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white flex items-center gap-1.5 transition"
                    >
                      <ArrowUpLeft className="w-3.5 h-3.5" />
                      <span>Підставити в редактор</span>
                    </button>
                  </div>
                </div>

                <pre className="p-3.5 rounded-lg bg-[#090d16] border border-slate-800 text-xs font-mono text-slate-100 overflow-x-auto max-h-72">
                  <code>{appliedResult.updatedCode}</code>
                </pre>
              </div>
            )}
          </div>
        )}

        {activeTab === 'optimizations' && (
          <div className="space-y-3">
            {result.optimizations.map((opt) => (
              <div
                key={opt.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                    <h4 className="text-sm font-semibold text-white">
                      {opt.title}
                    </h4>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                    Ефект: {opt.impact}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {opt.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-white">
                    Приклади юніт-тестів
                  </h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {result.tests.framework}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {result.tests.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => copyText(result.tests.testCode, 'tests')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition"
              >
                {copiedTests ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Скопійовано</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Копіювати тести</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-[#090d16] border border-slate-800 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
              <code>{result.tests.testCode}</code>
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};
