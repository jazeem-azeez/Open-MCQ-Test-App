import mongoose, { Document, Schema } from "mongoose";

export interface ICompetition extends Document {
  title: string;
  description: string;
  mcqUrls: string[];
  startDate: Date;
  endDate: Date;
  maxAttempts: number;
  isActive: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CompetitionSchema = new Schema<ICompetition>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"],
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    mcqUrls: {
      type: [String],
      required: [true, "MCQ URLs are required"],
      validate: {
        validator: function (urls: string[]) {
          return (
            urls.length > 0 &&
            urls.every((url) =>
              /^https:\/\/raw\.githubusercontent\.com\/.*\.md$/.test(url)
            )
          );
        },
        message: "All URLs must be valid GitHub raw markdown files",
      },
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
      validate: {
        validator: function (this: ICompetition, endDate: Date) {
          return endDate > this.startDate;
        },
        message: "End date must be after start date",
      },
    },
    maxAttempts: {
      type: Number,
      required: [true, "Max attempts is required"],
      min: [1, "Max attempts must be at least 1"],
      max: [10, "Max attempts cannot exceed 10"],
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Created by is required"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret._id = ret._id.toString();
        ret.createdBy = ret.createdBy.toString();
        return ret;
      },
    },
  }
);

// Indexes
CompetitionSchema.index({ isActive: 1 });
CompetitionSchema.index({ startDate: 1, endDate: 1 });
CompetitionSchema.index({ createdBy: 1 });

// Virtual for competition status
CompetitionSchema.virtual("status").get(function (this: ICompetition) {
  const now = new Date();
  if (now < this.startDate) return "scheduled";
  if (now > this.endDate) return "ended";
  if (this.isActive) return "active";
  return "inactive";
});

// Virtual for time remaining
CompetitionSchema.virtual("timeRemaining").get(function (this: ICompetition) {
  const now = new Date();
  if (now > this.endDate) return 0;
  return Math.max(0, this.endDate.getTime() - now.getTime());
});

// Pre-save middleware
CompetitionSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    this.title = this.title.trim();
  }
  if (this.isModified("description")) {
    this.description = this.description?.trim();
  }
  next();
});

export default mongoose.model<ICompetition>("Competition", CompetitionSchema);
