import mongoose, { Document, Schema } from "mongoose";

export interface IUserAnswer {
  questionId: string;
  selectedOption: string;
  isCorrect: boolean;
  timeSpent: number; // seconds
}

export interface IQuizResult {
  quizUrl: string;
  score: number;
  maxScore: number;
  timeTaken: number;
  answers: IUserAnswer[];
}

export interface IUserScore extends Document {
  userId: mongoose.Types.ObjectId;
  competitionId: mongoose.Types.ObjectId;
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  timeTaken: number;
  attemptsUsed: number;
  completedAt: Date;
  quizResults: IQuizResult[];
}

const UserAnswerSchema = new Schema<IUserAnswer>(
  {
    questionId: {
      type: String,
      required: [true, "Question ID is required"],
    },
    selectedOption: {
      type: String,
      required: [true, "Selected option is required"],
    },
    isCorrect: {
      type: Boolean,
      required: [true, "Is correct flag is required"],
    },
    timeSpent: {
      type: Number,
      required: [true, "Time spent is required"],
      min: [0, "Time spent cannot be negative"],
    },
  },
  { _id: false }
);

const QuizResultSchema = new Schema<IQuizResult>(
  {
    quizUrl: {
      type: String,
      required: [true, "Quiz URL is required"],
    },
    score: {
      type: Number,
      required: [true, "Score is required"],
      min: [0, "Score cannot be negative"],
    },
    maxScore: {
      type: Number,
      required: [true, "Max score is required"],
      min: [0, "Max score cannot be negative"],
    },
    timeTaken: {
      type: Number,
      required: [true, "Time taken is required"],
      min: [0, "Time taken cannot be negative"],
    },
    answers: [UserAnswerSchema],
  },
  { _id: false }
);

const UserScoreSchema = new Schema<IUserScore>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    competitionId: {
      type: Schema.Types.ObjectId,
      ref: "Competition",
      required: [true, "Competition ID is required"],
    },
    totalScore: {
      type: Number,
      required: [true, "Total score is required"],
      min: [0, "Total score cannot be negative"],
    },
    maxPossibleScore: {
      type: Number,
      required: [true, "Max possible score is required"],
      min: [0, "Max possible score cannot be negative"],
    },
    percentage: {
      type: Number,
      required: [true, "Percentage is required"],
      min: [0, "Percentage cannot be negative"],
      max: [100, "Percentage cannot exceed 100"],
    },
    timeTaken: {
      type: Number,
      required: [true, "Time taken is required"],
      min: [0, "Time taken cannot be negative"],
    },
    attemptsUsed: {
      type: Number,
      required: [true, "Attempts used is required"],
      min: [1, "Attempts used must be at least 1"],
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
    quizResults: [QuizResultSchema],
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret._id = ret._id.toString();
        ret.userId = ret.userId.toString();
        ret.competitionId = ret.competitionId.toString();
        return ret;
      },
    },
  }
);

// Indexes
UserScoreSchema.index({ userId: 1, competitionId: 1 }, { unique: true });
UserScoreSchema.index({ competitionId: 1, percentage: -1 });
UserScoreSchema.index({ userId: 1 });
UserScoreSchema.index({ completedAt: -1 });

// Pre-save middleware to calculate percentage
UserScoreSchema.pre("save", function (next) {
  if (this.maxPossibleScore > 0) {
    this.percentage =
      Math.round((this.totalScore / this.maxPossibleScore) * 100 * 100) / 100; // Round to 2 decimal places
  } else {
    this.percentage = 0;
  }
  next();
});

export default mongoose.model<IUserScore>("UserScore", UserScoreSchema);
