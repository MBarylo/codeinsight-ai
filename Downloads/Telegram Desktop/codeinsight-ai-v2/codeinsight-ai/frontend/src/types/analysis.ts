export interface CodeExplanation {
  summary: string;
  steps: string[];
}

export interface CodeIssue {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  lineHint?: string;
  title: string;
  description: string;
}

export interface CodeRecommendation {
  id: string;
  category: string;
  title: string;
  description: string;
  suggestedSnippet?: string;
}

export interface CodeOptimization {
  id: string;
  title: string;
  impact: string;
  description: string;
}

export interface CodeTests {
  framework: string;
  description: string;
  testCode: string;
}

export interface AnalysisResult {
  explanation: CodeExplanation;
  issues: CodeIssue[];
  recommendations: CodeRecommendation[];
  optimizations: CodeOptimization[];
  tests: CodeTests;
}

export interface ApplyRecommendationsResponse {
  updatedCode: string;
  appliedSummary: string;
}

export type ActiveTab =
  | 'explanation'
  | 'issues'
  | 'recommendations'
  | 'optimizations'
  | 'tests';
