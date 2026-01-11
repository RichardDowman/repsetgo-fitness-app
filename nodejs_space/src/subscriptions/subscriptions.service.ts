import { Injectable, Logger, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StripeService } from './stripe.service';

export interface SubscriptionStatus {
  is_premium: boolean;
  is_trial: boolean;
  trial_ends_at: string | null;
  subscription_status: 'trial' | 'active' | 'free' | 'cancelled' | 'expired';
  trial_days_remaining: number | null;
  subscription_ends_at: string | null;
  cancel_at_period_end: boolean;
  platform: 'stripe' | 'apple' | 'google' | null;
}

export interface FreeTierLimits {
  aiGenerationsRemaining: number;
  aiGenerationsTotal: number;
  recipesSaved: number;
  recipesSlotsAvailable: number;
  canGenerateRecipe: boolean;
  canSaveRecipe: boolean;
  workoutTemplatesLimit: number;
  bodyTrackingDaysLimit: number;
  canAccessRepSetGoWorkouts: boolean;
  canAccessPrograms: boolean;
  canAccessGoalSuggestions: boolean;
  canAccessExerciseTracking: boolean;
}

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);
  private readonly FREE_AI_GENERATIONS_PER_MONTH = 5;
  private readonly FREE_RECIPE_SLOTS = 1;
  private readonly FREE_WORKOUT_TEMPLATES = 3;
  private readonly FREE_BODY_TRACKING_DAYS = 30;
  private readonly TRIAL_DAYS = 7;

  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
  ) {}

  /**
   * Get user's subscription status
   */
  async getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        subscription_status: true,
        subscription_tier: true,
        subscription_platform: true,
        subscription_end_date: true,
        subscription_cancel_at_period_end: true,
        trial_end_date: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if trial or subscription has expired
    const now = new Date();
    let status = user.subscription_status as any;
    let tier = user.subscription_tier as 'free' | 'premium';

    if (status === 'free_trial' && user.trial_end_date && user.trial_end_date < now) {
      // Trial expired - update to free
      status = 'free';
      tier = 'free';
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          subscription_status: 'free',
          subscription_tier: 'free',
        },
      });
    } else if (status === 'premium' && user.subscription_end_date && user.subscription_end_date < now) {
      // Subscription expired
      status = 'expired';
      tier = 'free';
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          subscription_status: 'free',
          subscription_tier: 'free',
        },
      });
    }

    // Calculate trial days remaining
    let trialDaysRemaining: number | null = null;
    if (status === 'free_trial' && user.trial_end_date) {
      const diffTime = user.trial_end_date.getTime() - now.getTime();
      trialDaysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    // Transform to frontend-expected structure
    return {
      is_premium: tier === 'premium' && status === 'premium',
      is_trial: status === 'free_trial',
      trial_ends_at: user.trial_end_date?.toISOString() || null,
      subscription_status: status === 'free_trial' ? 'trial' : status === 'premium' ? 'active' : 'free',
      trial_days_remaining: trialDaysRemaining,
      subscription_ends_at: user.subscription_end_date?.toISOString() || null,
      cancel_at_period_end: user.subscription_cancel_at_period_end || false,
      platform: (user.subscription_platform as 'stripe' | 'apple' | 'google') || null,
    };
  }

  /**
   * Check if user has premium access (includes trial users)
   */
  async hasPremiumAccess(userId: string): Promise<boolean> {
    const status = await this.getSubscriptionStatus(userId);
    console.log('[hasPremiumAccess] Checking access for user:', {
      is_premium: status.is_premium,
      is_trial: status.is_trial,
      result: status.is_premium || status.is_trial,
    });
    return status.is_premium || status.is_trial;
  }

  /**
   * Get free tier limits and usage
   */
  async getFreeTierLimits(userId: string): Promise<FreeTierLimits> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        ai_generations_used: true,
        ai_generations_reset_date: true,
        recipes_saved_count: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if we need to reset monthly generations
    const now = new Date();
    const resetDate = user.ai_generations_reset_date;
    let generationsUsed = user.ai_generations_used;

    if (!resetDate || this.isNewMonth(resetDate, now)) {
      // Reset generations for new month
      generationsUsed = 0;
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          ai_generations_used: 0,
          ai_generations_reset_date: now,
        },
      });
    }

    const generationsRemaining = Math.max(0, this.FREE_AI_GENERATIONS_PER_MONTH - generationsUsed);
    const recipesSaved = user.recipes_saved_count;
    const recipeSlotsAvailable = Math.max(0, this.FREE_RECIPE_SLOTS - recipesSaved);

    // Check if user has premium access
    const hasPremium = await this.hasPremiumAccess(userId);

    return {
      aiGenerationsRemaining: generationsRemaining,
      aiGenerationsTotal: this.FREE_AI_GENERATIONS_PER_MONTH,
      recipesSaved,
      recipesSlotsAvailable: recipeSlotsAvailable,
      canGenerateRecipe: generationsRemaining > 0,
      canSaveRecipe: recipeSlotsAvailable > 0,
      workoutTemplatesLimit: this.FREE_WORKOUT_TEMPLATES,
      bodyTrackingDaysLimit: this.FREE_BODY_TRACKING_DAYS,
      canAccessRepSetGoWorkouts: hasPremium, // Only premium users
      canAccessPrograms: hasPremium, // Only premium users
      canAccessGoalSuggestions: hasPremium, // Only premium users
      canAccessExerciseTracking: hasPremium, // Only premium users
    };
  }

  /**
   * Check if user can generate an AI recipe
   */
  async canGenerateRecipe(userId: string): Promise<boolean> {
    const hasPremium = await this.hasPremiumAccess(userId);
    if (hasPremium) {
      return true;
    }

    const limits = await this.getFreeTierLimits(userId);
    return limits.canGenerateRecipe;
  }

  /**
   * Check if user can save a recipe
   */
  async canSaveRecipe(userId: string): Promise<boolean> {
    const hasPremium = await this.hasPremiumAccess(userId);
    if (hasPremium) {
      return true;
    }

    const limits = await this.getFreeTierLimits(userId);
    return limits.canSaveRecipe;
  }

  /**
   * Increment AI generation count
   */
  async incrementGenerationCount(userId: string, recipeData?: any): Promise<void> {
    const hasPremium = await this.hasPremiumAccess(userId);
    if (hasPremium) {
      // Premium users don't have limits, but still log for analytics
      await this.prisma.recipe_generation_history.create({
        data: {
          user_id: userId,
          recipe_name: recipeData?.name,
          recipe_data: recipeData,
        },
      });
      return;
    }

    // Check if can generate
    if (!(await this.canGenerateRecipe(userId))) {
      throw new ForbiddenException(
        `You've used all ${this.FREE_AI_GENERATIONS_PER_MONTH} free recipe generations this month. Upgrade to Premium for unlimited generations!`,
      );
    }

    // Increment count and log generation
    await this.prisma.$transaction([
      this.prisma.users.update({
        where: { id: userId },
        data: {
          ai_generations_used: {
            increment: 1,
          },
        },
      }),
      this.prisma.recipe_generation_history.create({
        data: {
          user_id: userId,
          recipe_name: recipeData?.name,
          recipe_data: recipeData,
        },
      }),
    ]);

    this.logger.log(`User ${userId} generated recipe (free tier)`);
  }

  /**
   * Increment recipe saved count
   */
  async incrementRecipeSavedCount(userId: string): Promise<void> {
    const hasPremium = await this.hasPremiumAccess(userId);
    if (hasPremium) {
      // Premium users have unlimited slots
      return;
    }

    // Check if can save
    if (!(await this.canSaveRecipe(userId))) {
      throw new ForbiddenException(
        `You've reached the limit of ${this.FREE_RECIPE_SLOTS} saved recipe. Delete an existing recipe or upgrade to Premium for unlimited storage!`,
      );
    }

    await this.prisma.users.update({
      where: { id: userId },
      data: {
        recipes_saved_count: {
          increment: 1,
        },
      },
    });

    this.logger.log(`User ${userId} saved recipe (free tier)`);
  }

  /**
   * Decrement recipe saved count (when user deletes a recipe)
   */
  async decrementRecipeSavedCount(userId: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { recipes_saved_count: true },
    });

    if (user && user.recipes_saved_count > 0) {
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          recipes_saved_count: {
            decrement: 1,
          },
        },
      });

      this.logger.log(`User ${userId} deleted recipe (free tier slot freed)`);
    }
  }

  /**
   * Start free trial for new user
   */
  async startFreeTrial(userId: string): Promise<void> {
    const now = new Date();
    const trialEndDate = new Date(now);
    trialEndDate.setDate(trialEndDate.getDate() + this.TRIAL_DAYS);

    await this.prisma.users.update({
      where: { id: userId },
      data: {
        subscription_status: 'free_trial',
        subscription_tier: 'premium', // Trial gives premium access
        trial_start_date: now,
        trial_end_date: trialEndDate,
        ai_generations_reset_date: now,
      },
    });

    this.logger.log(`Started ${this.TRIAL_DAYS}-day free trial for user ${userId}`);
  }

  /**
   * Create SetupIntent for collecting payment method without charging
   */
  async createSetupIntent(userId: string): Promise<string> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { email: true, stripe_customer_id: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Create Stripe customer if doesn't exist
    let customerId = user.stripe_customer_id;
    if (!customerId) {
      customerId = await this.stripeService.createCustomer(user.email, userId);
      await this.prisma.users.update({
        where: { id: userId },
        data: { stripe_customer_id: customerId },
      });
    }

    const clientSecret = await this.stripeService.createSetupIntent(customerId);
    this.logger.log(`Created SetupIntent for user ${userId}`);
    return clientSecret;
  }

  /**
   * Create subscription with 7-day trial after payment method collected
   */
  async createSubscriptionWithTrial(
    userId: string,
    paymentMethodId: string,
    priceId: string,
  ): Promise<any> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { email: true, stripe_customer_id: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (!user.stripe_customer_id) {
      throw new Error('Stripe customer not found');
    }

    // Create subscription with trial
    const subscription = await this.stripeService.createSubscriptionWithTrial(
      user.stripe_customer_id,
      paymentMethodId,
      priceId,
    );

    // Calculate trial end date
    const now = new Date();
    const trialEndDate = new Date(now);
    trialEndDate.setDate(trialEndDate.getDate() + this.TRIAL_DAYS);

    // Update user with subscription details
    await this.prisma.users.update({
      where: { id: userId },
      data: {
        subscription_status: 'free_trial',
        subscription_tier: 'premium',
        subscription_platform: 'stripe',
        stripe_subscription_id: subscription.id,
        trial_start_date: now,
        trial_end_date: trialEndDate,
        ai_generations_reset_date: now,
      },
    });

    this.logger.log(
      `Created subscription with trial for user ${userId}: ${subscription.id}`,
    );
    return subscription;
  }

  /**
   * Create Stripe checkout session
   */
  async createCheckoutSession(
    userId: string,
    priceId: string,
    successUrl: string,
    cancelUrl: string,
  ): Promise<string> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { email: true, stripe_customer_id: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Create Stripe customer if doesn't exist
    let customerId = user.stripe_customer_id;
    if (!customerId) {
      customerId = await this.stripeService.createCustomer(user.email, userId);
      await this.prisma.users.update({
        where: { id: userId },
        data: { stripe_customer_id: customerId },
      });
    }

    return await this.stripeService.createCheckoutSession(
      userId,
      priceId,
      successUrl,
      cancelUrl,
    );
  }

  /**
   * Activate premium subscription (called by webhook or IAP validation)
   */
  async activatePremiumSubscription(
    userId: string,
    platform: 'stripe' | 'apple' | 'google',
    subscriptionId: string,
    endDate?: Date,
  ): Promise<void> {
    const now = new Date();
    
    await this.prisma.users.update({
      where: { id: userId },
      data: {
        subscription_status: 'premium',
        subscription_tier: 'premium',
        subscription_platform: platform,
        subscription_start_date: now,
        subscription_end_date: endDate,
        stripe_subscription_id: platform === 'stripe' ? subscriptionId : undefined,
        trial_end_date: null, // Clear trial date
      },
    });

    this.logger.log(`Activated premium subscription for user ${userId} via ${platform}`);
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(userId: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        stripe_subscription_id: true,
        subscription_platform: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.subscription_platform === 'stripe' && user.stripe_subscription_id) {
      await this.stripeService.cancelSubscription(user.stripe_subscription_id);
      
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          subscription_cancel_at_period_end: true,
        },
      });

      this.logger.log(`Cancelled subscription for user ${userId}`);
    }
  }

  /**
   * Request subscription cancellation - checks if user is eligible for discount offer
   */
  async requestCancellation(userId: string): Promise<{
    can_offer_discount: boolean;
    discount_offer_used: boolean;
    subscription_status: string;
  }> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        subscription_status: true,
        discount_offer_used: true,
        trial_end_date: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Don't offer discount if:
    // 1. User is on free trial (let trial expire naturally)
    // 2. User already used their discount
    const isTrial = user.subscription_status === 'free_trial';
    const canOfferDiscount = !isTrial && !user.discount_offer_used;

    return {
      can_offer_discount: canOfferDiscount,
      discount_offer_used: user.discount_offer_used,
      subscription_status: user.subscription_status,
    };
  }

  /**
   * Apply 50% discount for 2 months (retention offer)
   */
  async applyRetentionDiscount(userId: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        discount_offer_used: true,
        subscription_status: true,
        stripe_customer_id: true,
        stripe_subscription_id: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.discount_offer_used) {
      throw new Error('Discount offer already used');
    }

    if (user.subscription_status === 'free_trial') {
      throw new Error('Cannot apply discount to trial users');
    }

    // Mark discount as used
    await this.prisma.users.update({
      where: { id: userId },
      data: {
        discount_offer_used: true,
        discount_offer_used_at: new Date(),
      },
    });

    // TODO: Apply actual 50% discount in Stripe
    // This would require Stripe API integration when using real payments
    this.logger.log(`Applied 50% retention discount for user ${userId}`);
  }

  /**
   * Confirm cancellation (without taking discount)
   */
  async confirmCancellation(userId: string): Promise<void> {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        subscription_status: true,
        subscription_end_date: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.subscription_status === 'free_trial') {
      // Just cancel trial immediately
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          subscription_status: 'free',
          subscription_tier: 'free',
          trial_end_date: null,
        },
      });
      this.logger.log(`Cancelled trial for user ${userId}`);
    } else {
      // Cancel at end of billing period
      await this.prisma.users.update({
        where: { id: userId },
        data: {
          subscription_cancel_at_period_end: true,
        },
      });
      this.logger.log(`Scheduled cancellation for user ${userId} at period end`);
    }
  }

  /**
   * Helper: Check if it's a new month
   */
  private isNewMonth(lastDate: Date, currentDate: Date): boolean {
    return (
      lastDate.getMonth() !== currentDate.getMonth() ||
      lastDate.getFullYear() !== currentDate.getFullYear()
    );
  }
}
