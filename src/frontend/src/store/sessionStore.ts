import { create } from "zustand";
import * as api from "@/lib/api";

export type PipelineStage = 0 | 1 | 2 | 3 | 4 | 5;

interface PipelineState {
  sessionId: string | null;
  stage: PipelineStage;
  problemText: string;
  remarks: api.Remark[];
  stacks: api.StackOption[];
  selectedStack: api.StackOption | null;
  solutions: api.SolutionOption[];
  selectedSolution: api.SolutionOption | null;
  qaAnswers: api.QAAnswer[];
  qaQuestions: { category: string; question: string; options: string[] }[];
  prdHtml: string;
  loading: boolean;
  error: string | null;

  createSession: () => Promise<void>;
  uploadFile: (file: File) => Promise<void>;
  fetchRemarks: () => Promise<void>;
  submitUserRemarks: (remarks: { text: string; stage: number }[]) => Promise<void>;
  fetchStacks: () => Promise<void>;
  selectStack: (stackId: string) => Promise<void>;
  fetchSolutions: () => Promise<void>;
  selectSolution: (solutionId: string) => Promise<void>;
  fetchQA: () => Promise<void>;
  submitQAAnswers: (answers: { category: string; selected_option: string; custom_text?: string }[]) => Promise<void>;
  loadPRD: () => Promise<void>;
  goToStage: (stage: PipelineStage) => void;
  clearError: () => void;
}

export const usePipelineStore = create<PipelineState>((set, get) => ({
  sessionId: null,
  stage: 0,
  problemText: "",
  remarks: [],
  stacks: [],
  selectedStack: null,
  solutions: [],
  selectedSolution: null,
  qaAnswers: [],
  qaQuestions: [],
  prdHtml: "",
  loading: false,
  error: null,

  createSession: async () => {
    set({ loading: true, error: null });
    try {
      const session = await api.createSession();
      set({ sessionId: session.id, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  uploadFile: async (file: File) => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      const result = await api.uploadFile(sessionId, file);
      const remarksData = await api.getRemarks(sessionId);
      set({
        problemText: result.text,
        remarks: remarksData,
        stage: 1,
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  fetchRemarks: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    try {
      const remarks = await api.getRemarks(sessionId);
      set({ remarks });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  submitUserRemarks: async (remarks) => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      const updatedRemarks = await api.submitRemarks(sessionId, remarks);
      const stacks = await api.getStacks(sessionId);
      set({
        remarks: updatedRemarks,
        stacks,
        stage: 2,
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  fetchStacks: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    try {
      const stacks = await api.getStacks(sessionId);
      const selected = stacks.find((s) => s.selected) || null;
      set({ stacks, selectedStack: selected });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  selectStack: async (stackId: string) => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      const stacks = await api.selectStack(sessionId, stackId);
      const selected = stacks.find((s) => s.selected) || null;
      const solutions = await api.getSolutions(sessionId);
      set({
        stacks,
        selectedStack: selected,
        solutions,
        stage: 3,
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  fetchSolutions: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    try {
      const solutions = await api.getSolutions(sessionId);
      const selected = solutions.find((s) => s.selected) || null;
      set({ solutions, selectedSolution: selected });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  selectSolution: async (solutionId: string) => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      const solutions = await api.selectSolution(sessionId, solutionId);
      const selected = solutions.find((s) => s.selected) || null;
      const qa = await api.getQA(sessionId);
      set({
        solutions,
        selectedSolution: selected,
        qaQuestions: qa.questions || [],
        qaAnswers: qa.answers || [],
        stage: 4,
        loading: false,
      });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  fetchQA: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    try {
      const qa = await api.getQA(sessionId);
      set({ qaQuestions: qa.questions || [], qaAnswers: qa.answers || [] });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  submitQAAnswers: async (answers) => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      await api.submitQA(sessionId, answers);
      const prdHtml = await api.getPRDPreview(sessionId);
      set({ qaAnswers: answers as any, prdHtml, stage: 5, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  loadPRD: async () => {
    const { sessionId } = get();
    if (!sessionId) return;
    set({ loading: true, error: null });
    try {
      const prdHtml = await api.getPRDPreview(sessionId);
      set({ prdHtml, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  goToStage: (stage: PipelineStage) => {
    const { stage: current } = get();
    if (stage < current) set({ stage });
  },

  clearError: () => set({ error: null }),
}));
