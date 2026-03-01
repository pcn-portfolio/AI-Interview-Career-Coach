import { create } from 'zustand';
import { QuestionData, ResponseData, InterviewType, InterviewRole, ExperienceLevel } from '@/types';

interface InterviewState {
  // Session setup
  sessionId: string | null;
  type: InterviewType | null;
  role: InterviewRole | null;
  level: ExperienceLevel | null;
  
  // Questions and responses
  questions: QuestionData[];
  currentQuestionIndex: number;
  responses: ResponseData[];
  
  // Recording state
  isRecording: boolean;
  recordingStartTime: Date | null;
  
  // Timer state
  timeRemaining: number;
  isTimerRunning: boolean;
  
  // UI state
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;

  // Actions
  setSession: (session: {
    id: string;
    type: InterviewType;
    role: InterviewRole;
    level: ExperienceLevel;
    questions: QuestionData[];
  }) => void;
  setCurrentQuestionIndex: (index: number) => void;
  addResponse: (response: ResponseData) => void;
  updateCurrentResponse: (updates: Partial<ResponseData>) => void;
  setRecording: (isRecording: boolean, startTime?: Date) => void;
  setTimeRemaining: (time: number) => void;
  setTimerRunning: (running: boolean) => void;
  setLoading: (loading: boolean) => void;
  setSubmitting: (submitting: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  sessionId: null,
  type: null,
  role: null,
  level: null,
  questions: [],
  currentQuestionIndex: 0,
  responses: [],
  isRecording: false,
  recordingStartTime: null,
  timeRemaining: 120, // 2 minutes default
  isTimerRunning: false,
  isLoading: false,
  isSubmitting: false,
  error: null,
};

export const useInterviewStore = create<InterviewState>((set, get) => ({
  ...initialState,

  setSession: (session) => set({
    sessionId: session.id,
    type: session.type,
    role: session.role,
    level: session.level,
    questions: session.questions,
    currentQuestionIndex: 0,
    responses: [],
  }),

  setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index }),

  addResponse: (response) => set((state) => ({
    responses: [...state.responses, response],
  })),

  updateCurrentResponse: (updates) => {
    const state = get();
    const currentQuestionId = state.questions[state.currentQuestionIndex]?.id;
    if (!currentQuestionId) return;

    set((state) => {
      const responseIndex = state.responses.findIndex(
        (r) => r.questionId === currentQuestionId
      );
      
      if (responseIndex >= 0) {
        const updatedResponses = [...state.responses];
        updatedResponses[responseIndex] = {
          ...updatedResponses[responseIndex],
          ...updates,
        };
        return { responses: updatedResponses };
      }
      
      return {
        responses: [
          ...state.responses,
          {
            id: crypto.randomUUID(),
            questionId: currentQuestionId,
            ...updates,
          } as ResponseData,
        ],
      };
    });
  },

  setRecording: (isRecording, startTime) => set({
    isRecording,
    recordingStartTime: startTime ?? null,
  }),

  setTimeRemaining: (time) => set({ timeRemaining: time }),

  setTimerRunning: (running) => set({ isTimerRunning: running }),

  setLoading: (loading) => set({ isLoading: loading }),

  setSubmitting: (submitting) => set({ isSubmitting: submitting }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));

// Selectors
export const selectCurrentQuestion = (state: InterviewState) =>
  state.questions[state.currentQuestionIndex];

export const selectCurrentResponse = (state: InterviewState) => {
  const currentQuestion = state.questions[state.currentQuestionIndex];
  if (!currentQuestion) return null;
  return state.responses.find((r) => r.questionId === currentQuestion.id);
};

export const selectProgress = (state: InterviewState) => ({
  current: state.currentQuestionIndex + 1,
  total: state.questions.length,
});

export const selectAverageScore = (state: InterviewState) => {
  const scoredResponses = state.responses.filter((r) => r.score !== null);
  if (scoredResponses.length === 0) return null;
  return scoredResponses.reduce((sum, r) => sum + (r.score ?? 0), 0) / scoredResponses.length;
};
