export interface Session {
  id: string;
  status: string;
  created_at: string;
}

export interface Remark {
  id: string;
  session_id: string;
  type: "clarification" | "scope_challenge" | "assumption" | "user_input";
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

export interface QAQuestion {
  category: string;
  question: string;
  options: string[];
}
