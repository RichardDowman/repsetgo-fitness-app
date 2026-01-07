import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly apiKey = process.env.ABACUSAI_API_KEY;
  private readonly apiUrl = 'https://apps.abacus.ai/api/sendNotificationEmail';

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<boolean> {
    try {
      const resetLink = `https://repsetgo.app/reset-password?token=${resetToken}`;
      
      const subject = 'Reset Your RepSetGo Password';
      const htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset Your Password</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1E293B 0%, #08428A 100%); padding: 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">RepSetGo</h1>
              <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Password Reset Request</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px;">
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Hi there,
              </p>
              
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                We received a request to reset your RepSetGo password. Click the button below to create a new password:
              </p>
              
              <!-- Reset Button -->
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #ED1C24 0%, #C41119 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 6px rgba(237, 28, 36, 0.3);">
                  Reset Password
                </a>
              </div>
              
              <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 30px 0 20px 0;">
                Or copy and paste this link into your browser:
              </p>
              
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 4px; border-left: 4px solid #08428A; word-break: break-all;">
                <a href="${resetLink}" style="color: #08428A; text-decoration: none; font-size: 14px;">${resetLink}</a>
              </div>
              
              <p style="color: #999999; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
                This link will expire in 1 hour for security reasons.
              </p>
              
              <p style="color: #666666; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #999999; font-size: 12px; line-height: 1.6; margin: 0;">
                This is an automated message from RepSetGo. Please do not reply to this email.
              </p>
              <p style="color: #999999; font-size: 12px; line-height: 1.6; margin: 10px 0 0 0;">
                © ${new Date().getFullYear()} RepSetGo. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: this.apiKey,
          subject: subject,
          body: htmlBody,
          is_html: true,
          recipient_email: email,
          sender_alias: 'RepSetGo',
        }),
      });

      const result = await response.json();
      
      if (!result.success) {
        this.logger.error(`Failed to send password reset email to ${email}: ${result.message}`);
        return false;
      }
      
      this.logger.log(`Password reset email sent successfully to ${email}`);
      return true;
    } catch (error) {
      this.logger.error(`Error sending password reset email to ${email}:`, error);
      return false;
    }
  }

  /**
   * Send welcome email to new users
   */
  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    try {
      const subject = `Welcome to RepSetGo, ${name}!`;
      const htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to RepSetGo</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
          <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1E293B 0%, #08428A 100%); padding: 40px 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">RepSetGo</h1>
              <p style="color: #ffffff; margin: 15px 0 0 0; font-size: 18px; opacity: 0.9;">Welcome to Your Fitness Journey! 💪</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px;">
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Hi ${name},
              </p>
              
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Thanks for joining RepSetGo! We're excited to be part of your fitness journey.
              </p>
              
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                Here's what you can do with RepSetGo:
              </p>
              
              <!-- Features -->
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 0 0 30px 0;">
                <div style="margin-bottom: 15px;">
                  <span style="color: #ED1C24; font-size: 18px; margin-right: 10px;">🏋️</span>
                  <span style="color: #333333; font-size: 15px;"><strong>Track Your Workouts</strong> - Log every rep, set, and exercise</span>
                </div>
                <div style="margin-bottom: 15px;">
                  <span style="color: #ED1C24; font-size: 18px; margin-right: 10px;">📊</span>
                  <span style="color: #333333; font-size: 15px;"><strong>Follow Pro Programs</strong> - 5 expert-designed training programs</span>
                </div>
                <div style="margin-bottom: 15px;">
                  <span style="color: #ED1C24; font-size: 18px; margin-right: 10px;">🥗</span>
                  <span style="color: #333333; font-size: 15px;"><strong>Smart Nutrition</strong> - AI meal planning and macro tracking</span>
                </div>
                <div>
                  <span style="color: #ED1C24; font-size: 18px; margin-right: 10px;">🏆</span>
                  <span style="color: #333333; font-size: 15px;"><strong>Earn Achievements</strong> - 50+ badges to unlock</span>
                </div>
              </div>
              
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Ready to get started? Start your <strong>7-day free trial</strong> and experience all the features RepSetGo has to offer!
              </p>
              
              <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0;">
                Let's make progress together! 🚀
              </p>
              
              <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
                Track. Train. Transform.<br>
                <strong style="color: #08428A;">The RepSetGo Team</strong>
              </p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #999999; font-size: 12px; line-height: 1.6; margin: 0;">
                Need help? Contact us anytime - we're here to support your fitness goals!
              </p>
              <p style="color: #999999; font-size: 12px; line-height: 1.6; margin: 10px 0 0 0;">
                © ${new Date().getFullYear()} RepSetGo. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deployment_token: this.apiKey,
          subject: subject,
          body: htmlBody,
          is_html: true,
          recipient_email: email,
          sender_alias: 'RepSetGo',
        }),
      });

      const result = await response.json();
      
      if (!result.success) {
        this.logger.error(`Failed to send welcome email to ${email}: ${result.message}`);
        return false;
      }
      
      this.logger.log(`Welcome email sent successfully to ${email}`);
      return true;
    } catch (error) {
      this.logger.error(`Error sending welcome email to ${email}:`, error);
      return false;
    }
  }
}
