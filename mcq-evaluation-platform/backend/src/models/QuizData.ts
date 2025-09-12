import mongoose, { Document, Schema } from "mongoose";

export interface IQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  score: number;
  explanation?: string;
}

export interface IQuizData extends Document {
  url: string;
  subject: string;
  minScore: number;
  questions: IQuestion[];
  parsedAt: Date;
  cacheExpiry: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    id: {
      type: String,
      required: [true, "Question ID is required"],
    },
    question: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, "Options are required"],
      validate: {
        validator: function (options: string[]) {
          return options.length >= 2 && options.length <= 6;
        },
        message: "Question must have between 2 and 6 options",
      },
    },
    correctAnswer: {
      type: String,
      required: [true, "Correct answer is required"],
    },
    score: {
      type: Number,
      required: [true, "Score is required"],
      min: [1, "Score must be at least 1"],
    },
    explanation: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const QuizDataSchema = new Schema<IQuizData>(
  {
    url: {
      type: String,
      required: [true, "URL is required"],
      unique: true,
      match: [
        /^https:\/\/raw\.githubusercontent\.com\/.*\.md$/,
        "URL must be a valid GitHub raw markdown file",
      ],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    minScore: {
      type: Number,
      required: [true, "Minimum score is required"],
      min: [0, "Minimum score cannot be negative"],
    },
    questions: {
      type: [QuestionSchema],
      required: [true, "Questions are required"],
      validate: {
        validator: function (questions: IQuestion[]) {
          return questions.length > 0;
        },
        message: "Quiz must have at least one question",
      },
    },
    parsedAt: {
      type: Date,
      default: Date.now,
    },
    cacheExpiry: {
      type: Date,
      required: [true, "Cache expiry is required"],
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret._id = ret._id.toString();
        return ret;
      },
    },
  }
);

// Indexes
QuizDataSchema.index({ url: 1 }, { unique: true });
QuizDataSchema.index({ cacheExpiry: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Virtual for total possible score
QuizDataSchema.virtual("totalPossibleScore").get(function (this: IQuizData) {
  return this.questions.reduce((total, question) => total + question.score, 0);
});

// Static method to clean up expired cache
QuizDataSchema.statics.cleanupExpired = async function () {
  const result = await this.deleteMany({ cacheExpiry: { $lt: new Date() } });
  console.log(`Cleaned up ${result.deletedCount} expired quiz cache entries`);
  return result;
};

export default mongoose.model<IQuizData>("QuizData", QuizDataSchema);
