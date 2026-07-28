const API_BASE = "/api";

export interface Session {
  id: string;
  status: string;
  created_at: string;
}

export interface Remark {
  id: string;
  session_id: string;
  type: "clarification" | "scope_challenge" | "assumption";
  text: string;
  user_response?: string;
  stage: number;
}

export interface StackOption {
  id: string;
  session_id: string;
  name: string;
  domain: string;
  frontend: string;
  backend: string;
  database: string;
  deployment: string;
  rationale: string;
  selected: boolean;
}

export interface SolutionOption {
  id: string;
  session_id: string;
  title: string;
  architecture: string;
  modules: string[];
  data_flow: string;
  build_time: string;
  differentiators: string[];
  selected: boolean;
}

export interface QAAnswer {
  id: string;
  session_id: string;
  category: string;
  selected_option: string;
  custom_text?: string;
}

export async function createSession(): Promise<Session> {
  const res = await fetch(`${API_BASE}/sessions`, { method: "POST" });
  return res.json();
}

export async function uploadFile(sessionId: string, file: File): Promise<{ text: string; summary: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/upload`, {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function getRemarks(sessionId: string): Promise<Remark[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/remarks`);
  return res.json();
}

export async function submitRemarks(sessionId: string, remarks: { text: string; stage: number }[]): Promise<Remark[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/remarks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ remarks }),
  });
  return res.json();
}

export async function getStacks(sessionId: string): Promise<StackOption[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/stacks`);
  return res.json();
}

export async function selectStack(sessionId: string, stackId: string): Promise<StackOption[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/stacks`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selected_id: stackId }),
  });
  return res.json();
}

export async function getSolutions(sessionId: string): Promise<SolutionOption[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/solutions`);
  return res.json();
}

export async function selectSolution(sessionId: string, solutionId: string): Promise<SolutionOption[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/solutions`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selected_id: solutionId }),
  });
  return res.json();
}

export interface QAQuestion {
  category: string;
  question: string;
  options: string[];
}

export interface QAResponse {
  questions: QAQuestion[];
  answers: QAAnswer[];
}

export async function getQA(sessionId: string): Promise<QAResponse> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/qa`);
  return res.json();
}

export async function submitQA(sessionId: string, answers: { category: string; selected_option: string; custom_text?: string }[]): Promise<QAAnswer[]> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/qa`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });
  return res.json();
}

export async function getPRDPreview(sessionId: string): Promise<string> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/prd`);
  return res.text();
}

export async function downloadPRDPdf(sessionId: string): Promise<Blob> {
  const res = await fetch(`${API_BASE}/sessions/${sessionId}/prd.pdf`);
  return res.blob();
}
