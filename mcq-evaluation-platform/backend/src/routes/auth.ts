import { Router } from "express";
import { AuthController, validateSendOTP, validateVerifyOTP } from "../controllers/auth.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP to email
 * @access  Public
 */
router.post("/send-otp", validateSendOTP, AuthController.sendOTP);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and login
 * @access  Public
 */
router.post("/verify-otp", validateVerifyOTP, AuthController.verifyOTP);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user info
 * @access  Private
 */
router.get("/me", authenticateToken, AuthController.getCurrentUser);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (client-side token removal)
 * @access  Private
 */
router.post("/logout", authenticateToken, AuthController.logout);

export default router;
