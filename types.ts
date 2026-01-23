
export interface GameState {
  hp: number;
  maxHp: number;
  hintsRemaining: number;
  score: number;
  consecutiveCorrect: number;
  difficultyLevel: number; // 1-5
  history: GameTurn[];
  isGameOver: boolean;
  isVictory: boolean;
  isLoading: boolean;
  diagnosticFeedback?: string;
  usedTaskIds: string[]; // Zapobieganie powtórkom
}

export interface GameTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
  mathProblem?: string;
  correctAnswer?: string;
  hintText?: string;
  wasCorrect?: boolean;
  imageUrl?: string;
  speechData?: string; 
  isVictory?: boolean;
  diagnosticFeedback?: string;
  taskId?: string;
  category?: string;
}

export interface GeminiResponse {
  narrativeText: string;
  mathProblem?: string;
  correctAnswer?: string;
  hintText?: string;
  isVictory?: boolean;
  diagnosticFeedback?: string;
  taskId?: string;
  category?: string;
}
