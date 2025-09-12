import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { OTPService } from "../services/otp.js";
import { EmailService } from "../services/email.js";

export class AuthController {
  /**
   * Send OTP to email
   */
  static async sendOTP(req: Request, res: Response): Promise<void> {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
        return;
      }

      const { email } = req.body;

      // Check rate limiting
      const rateLimitCheck = await OTPService.canRequestOTP(email);
      if (!rateLimitCheck.canRequest) {
        res.status(429).json({
          success: false,
          message: rateLimitCheck.reason,
          retryAfter: rateLimitCheck.retryAfter,
        });
        return;
      }

      // Create or update user
      let user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        user = new User({
          email: email.toLowerCase().trim(),
          isAdmin: email === process.env.ADMIN_EMAIL,
        });
        await user.save();
      }

      // Generate and send OTP
      const otp = await OTPService.createOTPSession(email);
      const emailSent = await EmailService.sendOTPEmail(email, otp);

      if (!emailSent) {
        res.status(500).json({
          success: false,
          message: "Failed to send OTP email. Please try again.",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "OTP sent successfully",
        email: email,
      });
    } catch (error) {
      console.error("Send OTP error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  /**
   * Verify OTP and login
   */
  static async verifyOTP(req: Request, res: Response): Promise<void> {
    try {
      // Validate input
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors.array(),
        });
        return;
      }

      const { email, otp } = req.body;

      // Verify OTP
      const isValidOTP = await OTPService.verifyOTP(email, otp);
      if (!isValidOTP) {
        res.status(400).json({
          success: false,
          message: "Invalid or expired OTP",
        });
        return;
      }

      // Get user
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        res.status(404).json({
          success: false,
          message: "User not found",
        });
        return;
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate JWT token
      const payload = {
        userId: user._id.toString(),
        email: user.email,
        isAdmin: user.isAdmin,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET!, {
        expiresIn: "7d",
      });

      res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: {
          _id: user._id.toString(),
          email: user.email,
          isAdmin: user.isAdmin,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt,
        },
      });
    } catch (error) {
      console.error("Verify OTP error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  /**
   * Get current user info
   */
  static async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const user = await User.findById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          message: "User not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        user: {
          _id: user._id.toString(),
          email: user.email,
          isAdmin: user.isAdmin,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt,
        },
      });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  /**
   * Logout (client-side token removal)
   */
  static async logout(req: Request, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  }
}

// Validation middleware
export const validateSendOTP = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),
];

export const validateVerifyOTP = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),
  body("otp")
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage("OTP must be exactly 6 digits"),
];
