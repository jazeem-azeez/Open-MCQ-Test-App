import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export class EmailService {
  private static transporter: nodemailer.Transporter;

  /**
   * Initialize the email transporter
   */
  static initialize(): void {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.EMAIL_PORT || "587"),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Verify connection configuration
    this.transporter.verify((error, success) => {
      if (error) {
        console.error("❌ Email service configuration error:", error);
      } else {
        console.log("✅ Email service ready");
      }
    });
  }

  /**
   * Send OTP email
   */
  static async sendOTPEmail(email: string, otp: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: "MCQ Platform - Verification Code",
        html: this.getOTPEmailTemplate(otp),
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log(`📧 OTP email sent to ${email}:`, result.messageId);
      return true;
    } catch (error) {
      console.error("❌ Failed to send OTP email:", error);
      return false;
    }
  }

  /**
   * Send welcome email to new users
   */
  static async sendWelcomeEmail(
    email: string,
    isAdmin: boolean = false
  ): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: "Welcome to MCQ Platform",
        html: this.getWelcomeEmailTemplate(isAdmin),
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log(`📧 Welcome email sent to ${email}:`, result.messageId);
      return true;
    } catch (error) {
      console.error("❌ Failed to send welcome email:", error);
      return false;
    }
  }

  /**
   * Send competition notification email
   */
  static async sendCompetitionNotification(
    email: string,
    competitionTitle: string,
    startDate: Date,
    endDate: Date
  ): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: `New Competition: ${competitionTitle}`,
        html: this.getCompetitionNotificationTemplate(
          competitionTitle,
          startDate,
          endDate
        ),
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log(
        `📧 Competition notification sent to ${email}:`,
        result.messageId
      );
      return true;
    } catch (error) {
      console.error("❌ Failed to send competition notification:", error);
      return false;
    }
  }

  /**
   * OTP Email Template
   */
  private static getOTPEmailTemplate(otp: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verification Code</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #4f46e5; text-align: center; padding: 20px; background: white; border-radius: 8px; margin: 20px 0; letter-spacing: 4px; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>MCQ Platform</h1>
            <p>Verification Code</p>
          </div>
          <div class="content">
            <h2>Hello!</h2>
            <p>You requested a verification code to access the MCQ Platform. Use the code below to complete your login:</p>
            <div class="otp-code">${otp}</div>
            <p><strong>This code will expire in 10 minutes.</strong></p>
            <p>If you didn't request this code, please ignore this email.</p>
            <p>Best regards,<br>The MCQ Platform Team</p>
          </div>
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Welcome Email Template
   */
  private static getWelcomeEmailTemplate(isAdmin: boolean): string {
    const role = isAdmin ? "Administrator" : "User";
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to MCQ Platform</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to MCQ Platform!</h1>
          </div>
          <div class="content">
            <h2>Hello!</h2>
            <p>Welcome to the MCQ Platform! You have been registered as a <strong>${role}</strong>.</p>
            <p>You can now:</p>
            <ul>
              ${
                isAdmin
                  ? "<li>Create and manage competitions</li><li>View leaderboards and analytics</li><li>Export results and reports</li>"
                  : "<li>Join active competitions</li><li>Take MCQ quizzes</li><li>View your scores and rankings</li>"
              }
            </ul>
            <p>Get started by visiting the platform and logging in with your email address.</p>
            <p>Best regards,<br>The MCQ Platform Team</p>
          </div>
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Competition Notification Email Template
   */
  private static getCompetitionNotificationTemplate(
    title: string,
    startDate: Date,
    endDate: Date
  ): string {
    const formatDate = (date: Date) =>
      date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Competition Available</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4f46e5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .competition-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Competition Available!</h1>
          </div>
          <div class="content">
            <h2>Hello!</h2>
            <p>A new competition has been created and is now available for participation:</p>
            <div class="competition-info">
              <h3>${title}</h3>
              <p><strong>Start Date:</strong> ${formatDate(startDate)}</p>
              <p><strong>End Date:</strong> ${formatDate(endDate)}</p>
            </div>
            <p>Log in to the platform to join this competition and test your knowledge!</p>
            <p>Best regards,<br>The MCQ Platform Team</p>
          </div>
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
