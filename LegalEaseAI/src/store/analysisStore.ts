import { create } from "zustand";
import { AnalysisResult, DocumentInput } from "../../../lib/types";

interface AnalysisState {
  analysisResult: AnalysisResult | null;
  analysisInput: DocumentInput | null;
  setAnalysis: (result: AnalysisResult, input: DocumentInput) => void;
  clearAnalysis: () => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  analysisResult: null,
  analysisInput: null,
  setAnalysis: (result, input) =>
    set({
      analysisResult: result,
      analysisInput: input,
    }),
  clearAnalysis: () =>
    set({
      analysisResult: null,
      analysisInput: null,
    }),
}));
