import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : "/api",
});

export interface ModuleData {
  _id: string;
  name: string;
  description: string;
  firstQuestionId: string;
}

export interface OptionData {
  index: number;
  text: string;
  nextQuestionId: string | null;
  nextModuleId: string | null;
}

export interface QuestionData {
  _id: string;
  moduleId: string;
  text: string;
  isCheckpoint: boolean;
  options: OptionData[];
}

export interface StartResult {
  userId: string;
  moduleId: string;
  moduleName: string;
  currentQuestionId: string;
  question: QuestionData;
  resumed: boolean;
}

export interface AnswerResult {
  userId: string;
  nextQuestionId: string | null;
  nextModuleId: string | null;
  nextQuestion: QuestionData | null;
  moduleSwitched: boolean;
  checkpointReached: boolean;
  conversationEnded: boolean;
}

export interface DeepLinkResult {
  question: QuestionData;
  redirected: boolean;
  redirectReason?: string;
  currentQuestionId: string;
}

export interface HistoryEntry {
  _id: string;
  userId: string;
  moduleId: { _id: string; name: string } | string;
  questionId: string;
  questionText: string;
  selectedOptionIndex: number;
  selectedOptionText: string;
  timestamp: string;
}

export const fetchModules = async (): Promise<ModuleData[]> => {
  const res = await api.get("/admin/modules");
  return res.data.data;
};

export const startModule = async (userId: string, moduleId: string): Promise<StartResult> => {
  const res = await api.post("/conversation/start", { userId, moduleId });
  return res.data.data;
};

export const submitAnswer = async (
  userId: string,
  moduleId: string,
  questionId: string,
  optionIndex: number
): Promise<AnswerResult> => {
  const res = await api.post("/conversation/answer", { userId, moduleId, questionId, optionIndex });
  return res.data.data;
};

export const goBack = async (userId: string, moduleId: string): Promise<{ question: QuestionData; currentQuestionId: string }> => {
  const res = await api.post("/conversation/back", { userId, moduleId });
  return res.data.data;
};

export const fetchHistory = async (userId: string): Promise<HistoryEntry[]> => {
  const res = await api.get(`/conversation/history/${userId}`);
  return res.data.data;
};

export const resolveDeepLink = async (
  userId: string,
  moduleId: string,
  questionId: string
): Promise<DeepLinkResult> => {
  const res = await api.get(`/conversation/question/${userId}/${moduleId}/${questionId}`);
  return res.data.data;
};

export const runSeed = async () => {
  const res = await api.post("/admin/seed");
  return res.data;
};
