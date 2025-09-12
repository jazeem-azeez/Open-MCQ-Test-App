export interface UserAnswer {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
  timeSpent: number; // seconds
}

export interface QuizResult {
  quizUrl: string;
  score: number;
  maxScore: number;
  timeTaken: number;
  answers: UserAnswer[];
}

export interface UserScore {
  _id: string;
  userId: string;
  competitionId: string;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTaken: number;
  attemptsUsed: number;
  completedAt: Date;
  quizResults: QuizResult[];
  rank?: number;
}

export interface LeaderboardEntry {
  rank: number;
  email: string;
  totalScore: number;
  percentage: number;
  timeTaken: number;
  attemptsUsed: number;
  completedAt: Date;
}

export interface QuizSubmissionRequest {
  competitionId: string;
  answers: UserAnswer[];
  timeTaken: number;
}

export interface QuizSubmissionResponse {
  success: boolean;
  score?: UserScore;
  message: string;
}
