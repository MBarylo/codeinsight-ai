import React, { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { CodeEditorPanel } from './components/CodeEditorPanel';
import { AnalysisOutputPanel } from './components/AnalysisOutputPanel';
import {
  analyzeCodeRequest,
  applyRecommendationsRequest,
  checkBackendHealth,
} from './api/codeinsightApi';
import {
  AnalysisResult,
  ApplyRecommendationsResponse,
} from './types/analysis';

export default function App() {
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [code, setCode] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [selectedRecIds, setSelectedRecIds] = useState<string[]>([]);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [appliedResult, setAppliedResult] =
    useState<ApplyRecommendationsResponse | null>(null);

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
  }, []);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    setAppliedResult(null);

    try {
      const data = await analyzeCodeRequest(code);
      setResult(data);
      setSelectedRecIds(data.recommendations.map((r) => r.id));
    } catch (err: any) {
      setError(err?.message || 'Виникла невідома помилка під час аналізу.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleRec = (id: string) => {
    setSelectedRecIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAllRecs = () => {
    if (!result) return;
    if (selectedRecIds.length === result.recommendations.length) {
      setSelectedRecIds([]);
    } else {
      setSelectedRecIds(result.recommendations.map((r) => r.id));
    }
  };

  const handleApplySelected = async () => {
    if (!result || selectedRecIds.length === 0) return;
    const chosen = result.recommendations.filter((r) =>
      selectedRecIds.includes(r.id),
    );

    setIsApplying(true);
    try {
      const updated = await applyRecommendationsRequest(code, chosen);
      setAppliedResult(updated);
    } catch (err: any) {
      setError(err?.message || 'Не вдалося застосувати обрані рекомендації.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleReplaceEditorCode = (newCode: string) => {
    setCode(newCode);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header backendOnline={backendOnline} />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          <CodeEditorPanel
            code={code}
            onChange={setCode}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
          />

          <AnalysisOutputPanel
            result={result}
            isAnalyzing={isAnalyzing}
            error={error}
            selectedRecIds={selectedRecIds}
            onToggleRec={handleToggleRec}
            onSelectAllRecs={handleSelectAllRecs}
            onApplySelected={handleApplySelected}
            isApplying={isApplying}
            appliedResult={appliedResult}
            onReplaceEditorCode={handleReplaceEditorCode}
          />
        </div>
      </main>
    </div>
  );
}
