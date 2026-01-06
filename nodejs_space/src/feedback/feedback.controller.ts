import { Controller, Post, Body, UseGuards, Request, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FeedbackService } from './feedback.service';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Feedback')
@Controller('feedback')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FeedbackController {
  private readonly logger = new Logger(FeedbackController.name);

  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @ApiOperation({ summary: 'Submit user feedback' })
  @ApiResponse({ status: 201, description: 'Feedback submitted successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async submitFeedback(
    @Request() req: any,
    @Body() submitFeedbackDto: SubmitFeedbackDto,
  ) {
    this.logger.log(`Feedback submission from user: ${req.user.userId}`);
    
    const result = await this.feedbackService.submitFeedback(
      req.user.userId,
      submitFeedbackDto,
    );

    return {
      success: true,
      message: 'Thank you for your feedback!',
      ...result,
    };
  }
}
