import crypto from "crypto";
import OTPSession from "../models/OTPSession.js";

export class OTPService {
  private static readonly OTP_LENGTH = 6;
  private static readonly OTP_EXPIRY_MINUTES = 10;
  private static readonly MAX_ATTEMPTS = 3;

  /**
   * Generate a random 6-digit OTP
   */
  static generateOTP(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Create a new OTP session for an email
   */
  static async createOTPSession(email: string): Promise<string> {
    // Clean up any existing OTP sessions for this email
    await OTPSession.deleteMany({ email });

    // Generate new OTP
    const otp = this.generateOTP();
    const expiresAt = new Date(Date.now() + this.OTP_EXPIRY_MINUTES * 60 * 1000);

    // Create new OTP session
    const otpSession = new OTPSession({
      email: email.toLowerCase().trim(),
      otp,
      expiresAt,
      attempts: 0,
    });

    await otpSession.save();
    return otp;
  }

  /**
   * Verify OTP for an email
   */
  static async verifyOTP(email: string, otp: string): Promise<boolean> {
    const otpSession = await OTPSession.findOne({
      email: email.toLowerCase().trim(),
      expiresAt: { $gt: new Date() },
    });

    if (!otpSession) {
      return false;
    }

    // Check if max attempts exceeded
    if (otpSession.attempts >= this.MAX_ATTEMPTS) {
      await OTPSession.deleteOne({ _id: otpSession._id });
      return false;
    }

    // Increment attempts
    otpSession.attempts += 1;

    if (otpSession.otp === otp) {
      // OTP is correct, delete the session
      await OTPSession.deleteOne({ _id: otpSession._id });
      return true;
    } else {
      // OTP is incorrect, save the updated attempts
      await otpSession.save();
      return false;
    }
  }

  /**
   * Check if an email has a valid OTP session
   */
  static async hasValidOTPSession(email: string): Promise<boolean> {
    const otpSession = await OTPSession.findOne({
      email: email.toLowerCase().trim(),
      expiresAt: { $gt: new Date() },
      attempts: { $lt: this.MAX_ATTEMPTS },
    });

    return !!otpSession;
  }

  /**
   * Get OTP session info for rate limiting
   */
  static async getOTPSessionInfo(email: string): Promise<{
    hasSession: boolean;
    attempts: number;
    expiresAt?: Date;
  }> {
    const otpSession = await OTPSession.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!otpSession) {
      return { hasSession: false, attempts: 0 };
    }

    return {
      hasSession: true,
      attempts: otpSession.attempts,
      expiresAt: otpSession.expiresAt,
    };
  }

  /**
   * Clean up expired OTP sessions
   */
  static async cleanupExpiredSessions(): Promise<number> {
    const result = await OTPSession.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    return result.deletedCount;
  }

  /**
   * Rate limiting check for OTP requests
   */
  static async canRequestOTP(email: string): Promise<{
    canRequest: boolean;
    reason?: string;
    retryAfter?: number;
  }> {
    const sessionInfo = await this.getOTPSessionInfo(email);

    if (!sessionInfo.hasSession) {
      return { canRequest: true };
    }

    if (sessionInfo.attempts >= this.MAX_ATTEMPTS) {
      return {
        canRequest: false,
        reason: "Maximum attempts exceeded. Please try again later.",
      };
    }

    if (sessionInfo.expiresAt && sessionInfo.expiresAt > new Date()) {
      const retryAfter = Math.ceil(
        (sessionInfo.expiresAt.getTime() - Date.now()) / 1000
      );
      return {
        canRequest: false,
        reason: "OTP already sent. Please wait before requesting another.",
        retryAfter,
      };
    }

    return { canRequest: true };
  }
}
