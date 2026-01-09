# Premium Flow Fixes - RepSetGo

## Overview
Implemented proper premium/free tier flow as per requirements:

**Option 1: Start 7-Day Trial**
- Collects payment details via Stripe BEFORE activating trial
- Unlocks ALL premium content for 7 days
- Auto-renews after trial unless cancelled

**Option 2: Continue with Free Version**
- User stays on free tier with strict limitations
- Must upgrade to access premium features

## Free Tier Limitations

### ✅ What FREE Users Get:
- ✅ 3 saved workout templates only
- ✅ 5 monthly AI meal generations
- ✅ 1 saved recipe
- ✅ 30 days body tracking
- ✅ Basic nutrition logging
- ✅ Exercise form videos

### ❌ What FREE Users DON'T Get:
- ❌ NO RepSetGo workouts (11 premium workouts locked)
- ❌ NO 7-day meal planner
- ❌ NO exercise progression tracking
- ❌ NO AI smart goal suggestions
- ❌ NO professional programs (3 programs locked)
- ❌ NO unlimited workout templates (only 3)
- ❌ NO unlimited history (30 days only)
- ❌ NO unlimited recipes (only 1)

## Changes Made

### Backend Changes

#### 1. `subscriptions.service.ts`
- Added `FREE_WORKOUT_TEMPLATES = 3` constant
- Added `FREE_BODY_TRACKING_DAYS = 30` constant
- Updated `FreeTierLimits` interface with new fields:
  - `workoutTemplatesLimit`
  - `bodyTrackingDaysLimit`
  - `canAccessRepSetGoWorkouts`
  - `canAccessPrograms`
  - `canAccessGoalSuggestions`
  - `canAccessExerciseTracking`
- Updated `getFreeTierLimits()` method to return these limits
- All premium features return `false` for free users

#### 2. `templates.service.ts`
- Added dependency injection for `SubscriptionsService`
- Added `FREE_WORKOUT_TEMPLATES = 3` constant
- Updated `create()` method to check template limit before saving
- Throws `ForbiddenException` if free user tries to save more than 3 templates

#### 3. `templates.module.ts`
- Added `SubscriptionsModule` to imports
- Enables SubscriptionsService injection in TemplatesService

### Frontend Changes

#### 1. `PaywallScreen.tsx`
- **"Start 7-Day Trial" button** now navigates to `PremiumUpgradeScreen`
  - This screen collects Stripe payment details first
  - Then creates subscription with trial period
  - User gets full premium access for 7 days
- **"Continue with Free Version" button** marks paywall as seen and continues
- Updated free tier limitations display with clear distinctions:
  - Green checkmarks (✓) for included features
  - Red X marks (✕) for excluded premium features
- Removed unused states (loading, showCelebration)
- Removed PremiumCelebrationModal import

#### 2. `SubscriptionContext.tsx`
- Updated `SubscriptionLimits` interface with new fields from backend
- Updated feature access flags to use backend limits:
  - `canAccessRepSetGo` uses `limits.canAccessRepSetGoWorkouts`
  - `canAccessPrograms` uses `limits.canAccessPrograms`
  - `canAccessGoalSuggestions` uses `limits.canAccessGoalSuggestions`
  - `canAccessExerciseProgression` uses `limits.canAccessExerciseTracking`

#### 3. `NewWorkoutScreen.tsx`
- Added imports: `useSubscription`, `UpgradeModal`, `UPGRADE_MESSAGES`
- Added subscription hooks: `hasPremiumAccess`, `limits`
- Added `upgradeModalVisible` state
- Updated `handleSaveAsTemplate()` to check template limit:
  - Fetches existing templates count
  - Compares against `limits.workoutTemplatesLimit` (3 for free)
  - Shows upgrade modal if limit reached
  - Only premium users can save unlimited templates
- Added `UpgradeModal` component to render tree

#### 4. `WorkoutSourceModal.tsx` (Already had gates)
- Already had RepSetGo workout gate using `canAccessRepSetGo`
- Shows lock icon and upgrade modal for free users

#### 5. `MealPlannerScreen.tsx`
- Added imports: `useSubscription`, `UpgradeModal`
- Added subscription hook: `canAccessMealPlanner`
- Added `upgradeModalVisible` state
- Updated `generatePlan()` to check premium access:
  - Shows upgrade modal if free user tries to generate 7-day meal plan
  - Only premium users can access meal planner
- Added `UpgradeModal` component to render tree
- **7-Day Meal Planner is now Premium-only feature**

## Premium Features Currently Gated

### ✅ Already Gated:
1. **RepSetGo Workouts** - `WorkoutSourceModal.tsx` (line 213)
2. **Programs** - `ProgramsScreen.tsx` uses `canAccessPrograms`
3. **AI Goals** - `EnhancedGoalsScreen.tsx` uses `canAccessGoalSuggestions`
4. **Exercise Tracking** - Uses `canAccessExerciseProgression`
5. **Recipe Generation** - Already limited to 5/month for free
6. **Recipe Storage** - Already limited to 1 for free

### ✅ Newly Gated:
7. **Workout Templates** - Now limited to 3 for free users
   - Frontend check in `NewWorkoutScreen.tsx`
   - Backend enforcement in `templates.service.ts`

8. **7-Day Meal Planner** - Premium-only feature
   - Frontend gate in `MealPlannerScreen.tsx`
   - Shows upgrade modal when free users try to generate meal plans

## Testing Checklist

### Free User Testing:
- [ ] Navigate to PaywallScreen after signup
- [ ] Click "Continue with Free Version"
- [ ] Verify RepSetGo workouts tab shows lock icon
- [ ] Try to access RepSetGo workout → should show upgrade modal
- [ ] Try to access Programs → should show upgrade modal
- [ ] Try to access AI Goals → should show upgrade modal
- [ ] Save 3 workout templates → should succeed
- [ ] Try to save 4th template → should show upgrade modal
- [ ] Generate 5 AI recipes → should succeed
- [ ] Try to generate 6th recipe → should show limit message
- [ ] Save 1 recipe → should succeed
- [ ] Try to save 2nd recipe → should show limit message
- [ ] Try to access 7-Day Meal Planner → should show upgrade modal
- [ ] Try to generate meal plan → should show upgrade modal

### Premium User Testing (Trial):
- [ ] Click "Start 7-Day Trial" on PaywallScreen
- [ ] Should navigate to PremiumUpgradeScreen
- [ ] Enter payment details (test card: 4242 4242 4242 4242)
- [ ] Complete payment setup
- [ ] Should start 7-day trial with full premium access
- [ ] Verify all premium features are unlocked:
  - [ ] RepSetGo workouts accessible
  - [ ] Programs accessible
  - [ ] AI Goals accessible
  - [ ] Unlimited workout templates
  - [ ] Unlimited recipe generation
  - [ ] Unlimited recipe storage
  - [ ] 7-Day Meal Planner accessible

## Deployment

After testing locally:
1. Verify all gates work correctly
2. Test payment flow on mobile (web shows "mobile app required" message)
3. Build and deploy checkpoint
4. Test on production URL

## Notes

- Payment collection is REQUIRED before starting trial (no more instant trial)
- Free users see clear limitations upfront
- All premium features are properly gated
- Backend enforces limits (can't bypass with API calls)
- Upgrade modals are contextual and explain benefits
