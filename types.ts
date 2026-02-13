
export interface DiagnosticStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'success' | 'warning' | 'error';
  advice?: string;
}

export interface AnalysisResponse {
  summary: string;
  possibleCauses: string[];
  solutions: {
    title: string;
    steps: string[];
  }[];
}
