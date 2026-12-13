import {
  AnalysisResult,
  ApplyRecommendationsResponse,
  CodeRecommendation,
} from '../types/analysis';

const API_BASE = '/api/analyze';

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeCodeRequest(code: string): Promise<AnalysisResult> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      err.message || `Помилка сервера (${response.status}). Перевірте запуск NestJS бекенду.`,
    );
  }

  return response.json();
}

export async function applyRecommendationsRequest(
  code: string,
  recommendations: CodeRecommendation[],
): Promise<ApplyRecommendationsResponse> {
  const response = await fetch(`${API_BASE}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, recommendations }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(
      err.message || `Помилка застосування змін (${response.status}).`,
    );
  }

  return response.json();
}
