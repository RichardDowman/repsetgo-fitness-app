import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('status')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user subscription status' })
  @ApiResponse({ status: 200, description: 'Returns subscription status' })
  async getSubscriptionStatus(@Request() req: any) {
    const userId = req.user.userId;
    return await this.subscriptionsService.getSubscriptionStatus(userId);
  }

  @Get('limits')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get free tier limits and usage' })
  @ApiResponse({ status: 200, description: 'Returns free tier limits' })
  async getFreeTierLimits(@Request() req: any) {
    const userId = req.user.userId;
    return await this.subscriptionsService.getFreeTierLimits(userId);
  }

  @Post('checkout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Stripe checkout session' })
  @ApiResponse({ status: 200, description: 'Returns checkout URL' })
  @HttpCode(HttpStatus.OK)
  async createCheckoutSession(
    @Request() req: any,
    @Body() body: { priceId: string; successUrl: string; cancelUrl: string },
  ) {
    const userId = req.user.userId;
    const checkoutUrl = await this.subscriptionsService.createCheckoutSession(
      userId,
      body.priceId,
      body.successUrl,
      body.cancelUrl,
    );

    return { url: checkoutUrl };
  }

  @Post('cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel subscription' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled' })
  @HttpCode(HttpStatus.OK)
  async cancelSubscription(@Request() req: any) {
    const userId = req.user.userId;
    await this.subscriptionsService.cancelSubscription(userId);
    return { message: 'Subscription cancelled successfully' };
  }

  @Post('setup-intent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create SetupIntent for collecting payment method' })
  @ApiResponse({ status: 200, description: 'Returns SetupIntent client secret' })
  @HttpCode(HttpStatus.OK)
  async createSetupIntent(@Request() req: any) {
    const userId = req.user.userId;
    const clientSecret = await this.subscriptionsService.createSetupIntent(userId);
    return { clientSecret };
  }

  @Post('create-with-trial')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create subscription with 7-day trial' })
  @ApiResponse({ status: 200, description: 'Subscription created with trial' })
  @HttpCode(HttpStatus.OK)
  async createSubscriptionWithTrial(
    @Request() req: any,
    @Body() body: { paymentMethodId: string; priceId: string },
  ) {
    const userId = req.user.userId;
    const subscription = await this.subscriptionsService.createSubscriptionWithTrial(
      userId,
      body.paymentMethodId,
      body.priceId,
    );
    return {
      subscriptionId: subscription.id,
      status: subscription.status,
      trialEnd: subscription.trial_end,
      message: 'Subscription created successfully with 7-day trial',
    };
  }

  @Post('start-trial')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Start free trial' })
  @ApiResponse({ status: 200, description: 'Free trial started' })
  @HttpCode(HttpStatus.OK)
  async startFreeTrial(@Request() req: any) {
    const userId = req.user.userId;
    await this.subscriptionsService.startFreeTrial(userId);
    return { message: 'Free trial started successfully' };
  }

  @Get('pricing')
  @ApiOperation({ summary: 'Get subscription pricing information' })
  @ApiResponse({ status: 200, description: 'Returns pricing info' })
  async getPricing() {
    return {
      monthly: {
        priceId: process.env.STRIPE_PRICE_MONTHLY,
        price: '£12.99',
        interval: 'month',
        description: 'RepSetGo Premium Monthly',
      },
      annual: {
        priceId: process.env.STRIPE_PRICE_ANNUAL,
        price: '£129.99',
        interval: 'year',
        description: 'RepSetGo Premium Annual (17% savings)',
        savings: '£25.89',
      },
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      trialDays: 7,
    };
  }

  @Post('request-cancellation')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Request subscription cancellation - checks if user can get discount offer' })
  @ApiResponse({ status: 200, description: 'Returns cancellation options with discount eligibility' })
  async requestCancellation(@Request() req: any) {
    const userId = req.user.userId;
    return await this.subscriptionsService.requestCancellation(userId);
  }

  @Post('apply-retention-discount')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Apply 50% discount for 2 months (retention offer)' })
  @ApiResponse({ status: 200, description: 'Discount applied successfully' })
  @ApiResponse({ status: 400, description: 'Discount already used or user not eligible' })
  async applyRetentionDiscount(@Request() req: any) {
    const userId = req.user.userId;
    await this.subscriptionsService.applyRetentionDiscount(userId);
    return { message: 'Discount applied successfully' };
  }

  @Post('confirm-cancellation')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Confirm subscription cancellation (without discount)' })
  @ApiResponse({ status: 200, description: 'Cancellation confirmed' })
  async confirmCancellation(@Request() req: any) {
    const userId = req.user.userId;
    await this.subscriptionsService.confirmCancellation(userId);
    return { message: 'Cancellation confirmed' };
  }

  // Webhook endpoint for Stripe (will be implemented in next step)
  // @Post('webhook')
  // async handleWebhook(@Request() req: any) {
  //   // Handle Stripe webhook events
  // }
}
