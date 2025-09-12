import mongoose, { Document, Schema } from "mongoose";

export interface IOTPSession extends Document {
  email: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  createdAt: Date;
}

const OTPSessionSchema = new Schema<IOTPSession>(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please provide a valid email",
      ],
    },
    otp: {
      type: String,
      required: [true, "OTP is required"],
      length: [6, "OTP must be exactly 6 digits"],
      match: [/^\d{6}$/, "OTP must be exactly 6 digits"],
    },
    expiresAt: {
      type: Date,
      required: [true, "Expiration date is required"],
      default: () => new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
    },
    attempts: {
      type: Number,
      default: 0,
      min: [0, "Attempts cannot be negative"],
      max: [3, "Maximum attempts exceeded"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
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
OTPSessionSchema.index({ email: 1 });
OTPSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Pre-save middleware
OTPSessionSchema.pre("save", function (next) {
  if (this.isModified("email")) {
    this.email = this.email.toLowerCase().trim();
  }
  next();
});

// Static method to clean up expired sessions
OTPSessionSchema.statics.cleanupExpired = async function () {
  const result = await this.deleteMany({ expiresAt: { $lt: new Date() } });
  console.log(`Cleaned up ${result.deletedCount} expired OTP sessions`);
  return result;
};

export default mongoose.model<IOTPSession>("OTPSession", OTPSessionSchema);
