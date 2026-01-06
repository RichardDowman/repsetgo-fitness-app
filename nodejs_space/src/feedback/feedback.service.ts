import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class FeedbackService {
  private readonly logger = new Logger(FeedbackService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    // Initialize email transporter if email is configured
    const notificationEmail = this.configService.get<string>('NOTIFICATION_EMAIL');
    if (notificationEmail) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.get<string>('SMTP_HOST'),
        port: this.configService.get<number>('SMTP_PORT'),
        secure: false,
        auth: {
          user: this.configService.get<string>('SMTP_USER'),
          pass: this.configService.get<string>('SMTP_PASS'),
        },
      });
    }
  }

  async submitFeedback(userId: string, dto: SubmitFeedbackDto) {
    try {
      // Save to database
      const feedback = await this.prisma.feedback.create({
        data: {
          user_id: userId,
          name: dto.name,
          email: dto.email,
          feedback_type: dto.feedbackType,
          rating: dto.rating,
          message: dto.message,
        },
      });

      this.logger.log(`Feedback saved: ${feedback.id}`);

      // Send email notification
      try {
        await this.sendEmailNotification(feedback);
      } catch (emailError) {
        this.logger.error('Failed to send email notification:', emailError);
        // Don't fail the request if email fails
      }

      // Log to Google Sheets (if configured)
      try {
        await this.logToGoogleSheets(feedback);
      } catch (sheetsError) {
        this.logger.error('Failed to log to Google Sheets:', sheetsError);
        // Don't fail the request if sheets logging fails
      }

      // Send WhatsApp notification (if configured)
      try {
        await this.sendWhatsAppNotification(feedback);
      } catch (whatsappError) {
        this.logger.error('Failed to send WhatsApp notification:', whatsappError);
        // Don't fail the request if WhatsApp fails
      }

      // Generate WhatsApp message URL
      const whatsappUrl = this.generateWhatsAppUrl(feedback);

      return {
        feedbackId: feedback.id,
        whatsappUrl, // Can be used internally if needed
      };
    } catch (error) {
      this.logger.error('Failed to submit feedback:', error);
      throw error;
    }
  }

  private async sendEmailNotification(feedback: any) {
    const notificationEmail = this.configService.get<string>('NOTIFICATION_EMAIL');
    if (!notificationEmail || !this.transporter) {
      this.logger.log('Email notifications not configured, skipping...');
      return;
    }

    const feedbackTypeLabels: Record<string, string> = {
      general: 'General Feedback',
      idea: 'Development Idea',
      bug: 'Bug Report',
      account: 'Account Issue',
      other: 'Other',
    };

    const ratingStars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #08428A;">New Feedback Received</h2>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>From:</strong> ${feedback.name} (${feedback.email})</p>
          <p><strong>Type:</strong> ${feedbackTypeLabels[feedback.feedback_type] || feedback.feedback_type}</p>
          <p><strong>Rating:</strong> ${ratingStars} (${feedback.rating}/5)</p>
          <p><strong>Submitted:</strong> ${new Date(feedback.created_at).toLocaleString('en-GB')}</p>
        </div>

        <div style="background: white; padding: 20px; border-left: 4px solid #08428A; margin: 20px 0;">
          <h3 style="margin-top: 0;">Message:</h3>
          <p style="white-space: pre-wrap;">${feedback.message}</p>
        </div>

        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          Feedback ID: ${feedback.id}<br>
          User ID: ${feedback.user_id}
        </p>
      </div>
    `;

    await this.transporter.sendMail({
      from: `"RepSetGo Feedback" <${this.configService.get<string>('SMTP_USER')}>`,
      to: notificationEmail,
      subject: `[RepSetGo] New ${feedbackTypeLabels[feedback.feedback_type]} - ${feedback.rating}★`,
      html: emailHtml,
    });

    this.logger.log(`Email notification sent to ${notificationEmail}`);
  }

  private async logToGoogleSheets(feedback: any) {
    const sheetsWebhookUrl = this.configService.get<string>('GOOGLE_SHEETS_WEBHOOK_URL');
    if (!sheetsWebhookUrl) {
      this.logger.log('Google Sheets webhook not configured, skipping...');
      return;
    }

    const feedbackTypeLabels: Record<string, string> = {
      general: 'General Feedback',
      idea: 'Development Idea',
      bug: 'Bug Report',
      account: 'Account Issue',
      other: 'Other',
    };

    // Send to Google Sheets via webhook (e.g., Zapier, Make.com, or Google Apps Script)
    const response = await fetch(sheetsWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        name: feedback.name,
        email: feedback.email,
        feedbackType: feedbackTypeLabels[feedback.feedback_type],
        rating: feedback.rating,
        message: feedback.message,
        userId: feedback.user_id,
        feedbackId: feedback.id,
      }),
    });

    if (!response.ok) {
      throw new Error(`Google Sheets webhook returned ${response.status}`);
    }

    this.logger.log('Feedback logged to Google Sheets');
  }

  private async sendWhatsAppNotification(feedback: any) {
    const whatsappWebhookUrl = this.configService.get<string>('WHATSAPP_WEBHOOK_URL');
    const whatsappNumber = this.configService.get<string>('WHATSAPP_NUMBER');
    
    if (!whatsappWebhookUrl || !whatsappNumber) {
      this.logger.log('WhatsApp notifications not configured, skipping...');
      return;
    }

    const feedbackTypeLabels: Record<string, string> = {
      general: 'General Feedback',
      idea: 'Development Idea',
      bug: 'Bug Report',
      account: 'Account Issue',
      other: 'Other',
    };

    const message = `*RepSetGo Feedback*\n\n` +
      `*From:* ${feedback.name}\n` +
      `*Email:* ${feedback.email}\n` +
      `*Type:* ${feedbackTypeLabels[feedback.feedback_type]}\n` +
      `*Rating:* ${feedback.rating}/5 ★\n` +
      `*Date:* ${new Date(feedback.created_at).toLocaleDateString('en-GB')}\n\n` +
      `*Message:*\n${feedback.message}\n\n` +
      `_Feedback ID: ${feedback.id}_`;

    // Send to webhook (Make.com, Zapier, n8n, or custom WhatsApp API)
    const response = await fetch(whatsappWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phone: whatsappNumber,
        message: message,
        feedbackId: feedback.id,
        name: feedback.name,
        email: feedback.email,
        feedbackType: feedbackTypeLabels[feedback.feedback_type],
        rating: feedback.rating,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`WhatsApp webhook returned ${response.status}`);
    }

    this.logger.log(`WhatsApp notification sent for feedback ${feedback.id}`);
  }

  private generateWhatsAppUrl(feedback: any): string {
    // Get WhatsApp number from env (without exposing to client)
    const whatsappNumber = this.configService.get<string>('WHATSAPP_NUMBER');
    if (!whatsappNumber) {
      return '';
    }

    const feedbackTypeLabels: Record<string, string> = {
      general: 'General Feedback',
      idea: 'Development Idea',
      bug: 'Bug Report',
      account: 'Account Issue',
      other: 'Other',
    };

    const message = `*RepSetGo Feedback*\n\n` +
      `*From:* ${feedback.name}\n` +
      `*Type:* ${feedbackTypeLabels[feedback.feedback_type]}\n` +
      `*Rating:* ${feedback.rating}/5 ★\n` +
      `*Date:* ${new Date(feedback.created_at).toLocaleDateString('en-GB')}\n\n` +
      `*Message:*\n${feedback.message}\n\n` +
      `_Feedback ID: ${feedback.id}_`;

    // WhatsApp URL format (only stored server-side, not sent to client)
    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;

    this.logger.log(`WhatsApp notification URL generated for feedback ${feedback.id}`);

    return url;
  }
}
