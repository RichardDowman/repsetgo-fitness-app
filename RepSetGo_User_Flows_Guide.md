# RepSetGo User Flows Guide
**Plain English Documentation**  
**Last Updated:** January 2026

---

## Table of Contents
1. [Onboarding Flow](#1-onboarding-flow)
2. [Upgrade & Trial Flow](#2-upgrade--trial-flow)
3. [Premium Features Access](#3-premium-features-access)
4. [Subscription Management & Cancellation](#4-subscription-management--cancellation)
5. [Free vs Premium Comparison](#5-free-vs-premium-comparison)

---

## 1. Onboarding Flow

### Step 1: Registration
**When:** First time user opens the app  
**Screen:** Registration Screen

**What happens:**
- User enters their email and password
- **Email validation:** System checks if email is already registered
  - If email exists: Red error message appears: "This email is already registered. Please login instead."
  - If email is new: Registration proceeds
- System creates user account
- Automatically logs user in after successful registration
- Sends welcome email to user's inbox

**Next:** Automatically navigate to Onboarding Screen

---

### Step 2: Fitness Profile Setup
**Screen:** Onboarding Screen  
**First-time users only**

**User fills in:**
1. **Personal Info:**
   - Name
   - Gender (Male/Female/Other)
   - Age
   
2. **Body Stats:**
   - Height (cm or feet/inches)
   - Weight (kg or lbs)

3. **Fitness Level:**
   - Beginner (New to training)
   - Intermediate (6-12 months experience)
   - Advanced (1+ years experience)

4. **Primary Goal:**
   - Build Muscle (Hypertrophy)
   - Get Stronger (Strength)
   - Lose Weight (Fat Loss)
   - Stay Healthy (Maintenance)
   - Athletic Performance
   - Get Toned (Muscle Definition)

5. **Available Equipment:**
   - Full Gym
   - Home Gym (Dumbbells, bench, etc.)
   - Bodyweight Only
   - Limited Equipment

**Visual Design:**
- Goal types shown as colored bubbles with icons
- Selected bubble has white checkmark
- "Save and Continue" button at bottom
- "Finish Later" button (only for first-time users)

**What happens after clicking "Save and Continue":**
- Profile saved to database
- System marks: "onboarding complete = true"
- Automatically navigates to Paywall Screen (7-day trial offer)

**What happens if user clicks "Finish Later":**
- Profile saved as-is (can be incomplete)
- Returns to Home Screen
- User can complete profile later from Profile tab

**Next:** Paywall Screen (trial offer)

---

### Step 3: Trial Offer (First-Time Users)
**Screen:** Paywall Screen  
**Trigger:** Automatically shown after completing fitness profile

**What user sees:**
- Large heading: "Start Your 7-Day Free Trial"
- "Then £12.99/month or £129.99/year after trial ends"
- List of 9 Premium Features with icons:
  - RepSetGo Workouts (elite training protocols)
  - Professional Programs (multi-week plans)
  - AI Smart Goal Suggestions
  - Exercise Progression Tracking
  - Unlimited Prep Chef Meals (AI recipes)
  - 7-Day Meal Planner
  - Unlimited Recipe Storage
  - Unlimited Workout Templates
  - Unlimited History

**Pricing toggle:**
- Monthly: £12.99/month (£155.88 per year)
- Annual: £129.99/year (Save £25.89 = 17% off)

**Trial Activation Process (Web Version):**
1. User reads features
2. Ticks checkbox: "I agree to Terms & Conditions and Privacy Policy"
3. Clicks blue button: "Start 7-Day Free Trial"
4. System processes:
   - Creates trial subscription in database
   - Sets: `subscription_status = 'free_trial'`
   - Sets: `subscription_tier = 'premium'`
   - Sets: `trial_end_date = today + 7 days`
5. Celebration modal appears with confetti animation 🎉
6. User clicks "Let's Go!" button
7. Navigates to Home Screen

**Trial Activation Process (Mobile Version - iOS/Android):**
1. User reads features
2. **Must enter credit card** (required by Apple/Google, but won't be charged during trial)
3. Ticks checkbox: "I agree to Terms & Conditions"
4. Clicks "Start 7-Day Free Trial"
5. System:
   - Collects payment method via Stripe
   - Saves payment method (not charged yet)
   - Activates trial
6. Celebration modal with confetti 🎉
7. Navigate to Home Screen

**Important Notes:**
- **No charge during 7 days**
- User can cancel anytime during trial (no charge)
- After 7 days, auto-converts to paid subscription (£12.99/month or £129.99/year)
- Can skip trial and explore free features by clicking "X" (close button)

**Next:** Home Screen with full premium access

---

## 2. Upgrade & Trial Flow

### Scenario A: User Completes Onboarding → Trial Offer
**This is the main path (covered in Step 3 above)**

User Journey:
```
Register → Fitness Profile → Paywall (trial offer) → Home Screen with Premium Access
```

---

### Scenario B: Existing Free User Wants to Upgrade
**When:** User clicks on locked premium features

#### Trigger Points (Where User Sees Locks):
1. **RepSetGo Workouts Tab**
   - Location: Home Screen → "Start Workout" → "RepSetGo" tab
   - What happens:
     - Free user sees lock icon on all 11 premium workouts
     - Clicks "Unlock RepSetGo Workouts" button
     - Upgrade modal appears

2. **Professional Programs**
   - Location: Programs tab
   - What happens:
     - Free user sees "3 Programs Available (Premium)"
     - All programs show lock icons
     - Clicks any program → Upgrade modal appears

3. **7-Day Meal Planner**
   - Location: Nutrition tab → "Meal Plans" button
   - What happens:
     - Button shows lock icon
     - Clicks button → Upgrade modal appears

4. **AI Goal Suggestions**
   - Location: Goals tab
   - What happens:
     - Free users don't see "Get AI Suggestions" button
     - Premium banner at top: "Unlock AI-Powered Goal Suggestions"
     - Clicks banner → Upgrade modal appears

5. **Exercise Progression Charts**
   - Location: Progress tab → Any exercise
   - What happens:
     - Free users see limited chart data
     - "Upgrade for full progression tracking" message
     - Clicks message → Upgrade modal appears

---

### Upgrade Modal Flow

**What Upgrade Modal Shows:**
- **Title:** Specific to feature (e.g., "Unlock RepSetGo Workouts")
- **Message:** Brief explanation of feature value
- **Features list:** 3-5 key features with checkmarks
- **Two buttons:**
  - "Start 7-Day Free Trial" (blue primary button)
  - "X" Close button (top-right corner)

**What happens when clicking "Start 7-Day Free Trial":**

1. **Upgrade Modal closes**
2. **Parent modal closes** (e.g., WorkoutSourceModal)  
   *(This fix was applied in latest update - prevents modals stacking behind paywall)*
3. **Navigate to Paywall Screen** (clean, no modals behind)
4. **User sees trial offer** (same as onboarding)
5. **User accepts terms → Clicks "Start 7-Day Free Trial"**
6. **Trial activates** → Celebration modal appears 🎉
7. **User clicks "Let's Go!"**
8. **Navigate to Home Screen** (NOT back to previous modal!)
9. **All premium features immediately unlocked**

**Critical Fix Applied (Jan 2026):**
- **Old behavior:** After clicking trial button, WorkoutSourceModal stayed open behind Paywall → After trial activation, user navigated back to WorkoutSourceModal → Features still appeared locked
- **New behavior:** WorkoutSourceModal closes before navigating to Paywall → After trial activation, navigates to Home Screen → User can access features fresh with locks removed

---

### What Happens During Trial Activation

**Backend Process:**
1. API call to: `POST /api/subscriptions/start-trial`
2. Database updates:
   ```
   subscription_status = 'free_trial'
   subscription_tier = 'premium'
   trial_start_date = current date/time
   trial_end_date = current date/time + 7 days
   ```
3. Returns success response

**Frontend Process:**
1. Receives success response
2. Calls `refreshStatus()` → Updates: `is_trial = true`
3. Calls `refreshLimits()` → Updates: 
   - `canAccessRepSetGo = true`
   - `canAccessPrograms = true`
   - `canAccessMealPlanner = true`
   - All premium flags = `true`
4. Shows celebration modal
5. After user clicks "Let's Go!": Navigate to Home Screen

**Feature Gates Unlock:**
- RepSetGo Workouts: All 11 workouts accessible
- Professional Programs: All 3 programs accessible
- Meal Planner: Full 7-day planning available
- AI Recipes: Unlimited generations
- Exercise Progression: Full analytics enabled
- Goal Suggestions: AI recommendations enabled

---

## 3. Premium Features Access

### Free Tier Limits

**Workout Features:**
- ✅ Unlimited blank workouts (create custom workouts)
- ✅ 3 workout templates (can save 3 custom templates)
- ❌ RepSetGo Workouts (0 of 11 available)
- ❌ Professional Programs (0 of 3 available)

**Nutrition Features:**
- ✅ Track meals manually
- ✅ 10 AI recipe generations per month (resets monthly)
- ✅ Save 10 recipes
- ❌ 7-Day Meal Planner
- ❌ Unlimited AI recipes
- ❌ Unlimited recipe storage

**Progress Features:**
- ✅ View last 30 days of workout history
- ✅ Basic exercise stats
- ❌ Full historical data (all-time)
- ❌ Exercise progression charts
- ❌ Body measurement trends

**Goals Features:**
- ✅ Set manual goals
- ❌ AI-powered goal suggestions
- ❌ Smart goal recommendations

**Other:**
- ✅ All calculators (1RM, TDEE, Protein)
- ✅ Achievement badges
- ✅ Basic feedback system

---

### Premium Tier Features

**Workout Features:**
- ✅ All 11 RepSetGo Workouts:
  - Power Builder
  - Progressive Overload
  - Max Strength Protocol
  - Pump Chaser
  - Upper/Lower Split
  - Push/Pull/Legs - Push
  - Athletic Performance
  - Metabolic Conditioning
  - Full Body Basics
  - Introduction to Dropsets
  - Beginner Supersets
- ✅ All 3 Professional Programs:
  - Beginner Strength Builder (4 weeks)
  - Hypertrophy Builder (6 weeks)
  - Powerlifting Protocol (8 weeks)
- ✅ Unlimited workout templates
- ✅ Advanced workout techniques (dropsets, supersets, rest-pause)

**Nutrition Features:**
- ✅ Unlimited AI recipe generations (Prep Chef)
- ✅ 7-Day Meal Planner with auto-generated plans
- ✅ Unlimited recipe storage
- ✅ Automated grocery lists
- ✅ Meal-by-meal nutrition breakdown
- ✅ AI meal suggestions based on preferences

**Progress Features:**
- ✅ Unlimited workout history (all-time data)
- ✅ Exercise progression charts with trend analysis
- ✅ Personal record tracking for every exercise
- ✅ Body measurement trends (unlimited history)
- ✅ Advanced analytics dashboards

**Goals Features:**
- ✅ AI-powered goal suggestions
- ✅ Smart goal recommendations based on training data
- ✅ Performance-based goal adjustments

**Enhanced Experience:**
- ✅ No ads (none shown to free users either, but reserved for future)
- ✅ Priority support
- ✅ Early access to new features

---

### How Premium Access is Checked

**System Logic:**
```javascript
// User has premium access if EITHER:
hasPremiumAccess = is_premium OR is_trial

// Where:
is_premium = user has active paid subscription
is_trial = user is in 7-day trial period (trial_end_date > today)
```

**Feature Gate Check Flow:**
1. User tries to access feature (e.g., clicks RepSetGo tab)
2. Frontend calls: `GET /api/subscriptions/limits`
3. Backend checks: `hasPremiumAccess(userId)`
4. Returns: `canAccessRepSetGo = true/false`
5. Frontend shows/hides lock based on response

**Real-time Refresh:**
- Subscription status refreshed when:
  - App loads
  - User opens modal requiring premium check
  - After trial activation
  - After subscription purchase
  - When navigating back to app from background

---

## 4. Subscription Management & Cancellation

### Viewing Subscription Status

**Location:** Profile Tab → "Manage Account" button (top of screen)

**For Trial Users:**
```
Subscription Status: Free Trial
Trial Ends: 7 days remaining
Next Billing: None (trial active)
```

**For Premium Users:**
```
Subscription Status: Premium
Billing: £12.99/month (or £129.99/year)
Next Billing Date: DD/MM/YYYY
Cancel at Period End: No
```

**For Free Users:**
```
Subscription Status: Free
Upgrade to unlock all features
[Start 7-Day Free Trial button]
```

---

### Cancellation Process

**Step 1: Access Cancellation**
1. Open app → Go to Profile tab
2. Tap "Manage Account" button (blue button, top of screen)
3. Scroll down to "Subscription Management" section
4. See current subscription details

**Step 2: Cancel Subscription**
1. Tap red "Cancel Subscription" button
2. Confirmation dialog appears:
   ```
   Are you sure you want to cancel?
   
   You'll still have access to Premium features until:
   [end date of current billing period]
   
   [Cancel Subscription] [Keep Premium]
   ```
3. Tap "Cancel Subscription" to confirm

**Step 3: What Happens After Cancellation**

**Backend Process:**
1. API call to: `POST /api/subscriptions/cancel`
2. System contacts Stripe to cancel subscription
3. Database updates:
   ```
   subscription_cancel_at_period_end = true
   subscription_end_date = end of current billing period
   ```
4. Sends cancellation confirmation email

**Subscription Status Changes:**
```
BEFORE: Premium (renews on DD/MM/YYYY)
AFTER: Premium (ends on DD/MM/YYYY) - No renewal
```

**Access During Notice Period:**
- ✅ **Full premium access continues** until end of paid period
- ✅ User can still use all premium features
- ✅ No immediate loss of access

**After Billing Period Ends:**
- ❌ Subscription converts to Free tier
- ❌ Premium features become locked
- ✅ All workout history saved
- ✅ All data retained (recipes, measurements, etc.)
- ✅ Can re-subscribe anytime to regain access

---

### Cancelling During Trial

**What happens if user cancels during 7-day trial:**
1. Go to Profile → Manage Account → Cancel Subscription
2. Confirmation dialog:
   ```
   Cancel Your Free Trial?
   
   Your trial will end immediately and you'll lose access to:
   - RepSetGo Workouts
   - Professional Programs
   - 7-Day Meal Planner
   - Unlimited AI Recipes
   - Exercise Progression
   - And more...
   
   [Cancel Trial] [Keep Trial]
   ```
3. If confirmed:
   - Trial ends **immediately**
   - Account reverts to Free tier
   - No charge applied
   - Can start new trial later (1 trial per user)

**Important:** Web trial users (no payment method) can just stop using the app - trial expires automatically after 7 days with no charge.

---

### Re-subscribing After Cancellation

**Option 1: During Notice Period**
- Location: Manage Account screen
- Button appears: "Reactivate Subscription" (green button)
- Clicking reactivates: Sets `cancel_at_period_end = false`
- Subscription will renew normally at next billing date

**Option 2: After Subscription Ended**
- Same as new upgrade flow
- Go to any premium feature → See lock
- Click "Upgrade to Premium" button
- Shows Paywall Screen with pricing
- **Note:** No trial available (already used)
- User must choose monthly (£12.99) or annual (£129.99)
- Must enter payment details
- Charged immediately
- Premium access restored instantly

---

## 5. Free vs Premium Comparison

### Quick Reference Table

| Feature | Free Tier | Premium Tier |
|---------|-----------|--------------|
| **Blank Workouts** | Unlimited | Unlimited |
| **Workout Templates** | 3 saved | Unlimited |
| **RepSetGo Workouts** | 0 of 11 | All 11 ✅ |
| **Professional Programs** | 0 of 3 | All 3 ✅ |
| **AI Recipe Generation** | 10/month | Unlimited ✅ |
| **Saved Recipes** | 10 max | Unlimited ✅ |
| **7-Day Meal Planner** | ❌ | ✅ |
| **Workout History** | Last 30 days | All-time ✅ |
| **Exercise Progression** | Basic | Advanced charts ✅ |
| **Body Measurements** | Last 30 days | All-time ✅ |
| **AI Goal Suggestions** | ❌ | ✅ |
| **Calculators** | ✅ | ✅ |
| **Achievement Badges** | ✅ | ✅ |

---

### Pricing Summary

**7-Day Free Trial:**
- Full premium access
- No credit card required (web version)
- Cancel anytime - no charge
- Auto-converts to paid after 7 days

**Monthly Subscription:**
- £12.99 per month
- Billed monthly on same day each month
- Cancel anytime - access until period end
- Total yearly cost: £155.88

**Annual Subscription:**
- £129.99 per year (save £25.89 = 17% discount)
- Billed once per year
- Cancel anytime - access until year end
- Best value for committed users

---

### User Journey Maps

#### Journey 1: New User → Trial → Premium
```
1. Download app
2. Register account (email + password)
3. Complete fitness profile (name, goals, etc.)
4. Sees trial offer (7-day free)
5. Accepts terms → Starts trial
6. Celebration modal 🎉
7. Explores app with full premium access
8. Day 7: Receives email reminder ("Trial ending soon")
9. Trial converts to £12.99/month
10. Continues as premium user
```

#### Journey 2: New User → Skip Trial → Free User → Later Upgrade
```
1. Download app
2. Register account
3. Complete fitness profile
4. Sees trial offer → Clicks "X" to skip
5. Uses free features (blank workouts, basic tracking)
6. Day 5: Tries to access RepSetGo workout → Sees lock
7. Clicks "Unlock" → Upgrade modal appears
8. Clicks "Start Trial" → Goes to Paywall
9. Accepts terms → Trial activates
10. Celebration modal 🎉
11. Now has premium access
```

#### Journey 3: Free User Clicks Locked Feature
```
1. Free user on Home Screen
2. Taps "Start Workout"
3. WorkoutSourceModal opens
4. Taps "RepSetGo" tab
5. Sees all 11 workouts with locks 🔒
6. Taps "Unlock RepSetGo Workouts" button
7. UpgradeModal appears (overlay)
8. Reads features list
9. Taps "Start 7-Day Free Trial"
10. WorkoutSourceModal CLOSES (fixed behavior)
11. Navigates to PaywallScreen (clean)
12. Accepts terms → Taps "Start 7-Day Free Trial"
13. Trial activates → Celebration modal 🎉
14. Taps "Let's Go!"
15. Navigates to Home Screen
16. Taps "Start Workout" again
17. WorkoutSourceModal opens fresh
18. Taps "RepSetGo" tab
19. All 11 workouts now UNLOCKED ✅
20. Taps any workout → Starts workout immediately
```

#### Journey 4: Premium User Cancels
```
1. Premium user (has been paying for 3 months)
2. Opens Profile tab
3. Taps "Manage Account"
4. Scrolls to "Subscription Management"
5. Sees: "Premium - £12.99/month - Renews 15/01/2026"
6. Taps red "Cancel Subscription" button
7. Confirmation dialog: "Still have access until 15/01/2026"
8. Taps "Cancel Subscription"
9. Sees: "Premium (ends 15/01/2026) - No renewal"
10. Receives cancellation email
11. Continues using premium features until 15/01
12. 15/01: Account converts to Free
13. Premium features become locked again
14. Can re-subscribe anytime (no trial, must pay)
```

---

## Technical Notes for Developers

### Key Backend Endpoints

**Trial Management:**
- `POST /api/subscriptions/start-trial` - Activates 7-day trial
- `GET /api/subscriptions/status` - Returns current subscription status
- `GET /api/subscriptions/limits` - Returns feature access flags

**Subscription Management:**
- `POST /api/subscriptions/checkout` - Creates Stripe checkout session
- `POST /api/subscriptions/cancel` - Cancels subscription (at period end)
- `POST /api/subscriptions/reactivate` - Reactivates cancelled subscription

**Payment Processing:**
- `POST /api/subscriptions/setup-intent` - Creates Stripe setup intent (mobile)
- `POST /api/subscriptions/webhook` - Stripe webhook handler

### Key Database Fields

**Users Table:**
```sql
subscription_status: 'free' | 'free_trial' | 'premium' | 'cancelled'
subscription_tier: 'free' | 'premium'
trial_start_date: DateTime (when trial started)
trial_end_date: DateTime (when trial ends)
subscription_end_date: DateTime (when paid period ends)
subscription_cancel_at_period_end: Boolean
stripe_customer_id: String
subscription_platform: 'stripe' | 'apple' | 'google'
```

### Premium Access Logic

**Backend Check:**
```typescript
async hasPremiumAccess(userId: string): Promise<boolean> {
  const status = await getSubscriptionStatus(userId);
  return status.is_premium || status.is_trial;
}
```

**Where Premium Access is Checked:**
- RepSetGo workouts list
- Professional programs list
- 7-Day meal planner access
- AI goal suggestions
- Exercise progression charts
- Recipe generation limits
- Recipe storage limits
- Workout template limits
- Historical data access

### Recent Critical Fixes (Jan 2026)

**Bug #1: hasPremiumAccess() Always Returning False**
- **Issue:** Method checked `status.tier` and `status.status` properties that didn't exist
- **Fix:** Changed to check `status.is_premium || status.is_trial`
- **Impact:** Trial users can now access premium features

**Bug #2: Navigation Stack Issue**
- **Issue:** WorkoutSourceModal stayed open behind Paywall → After trial, navigated back to modal with locks still showing
- **Fix:** Added `onUpgrade` callback to close parent modal before navigating
- **Impact:** Clean navigation flow, premium features unlock immediately after trial

---

## Support & Help

**Common User Questions:**

**Q: Why am I being charged after 7 days?**
A: The 7-day free trial automatically converts to a paid subscription (£12.99/month or £129.99/year) unless you cancel before the trial ends.

**Q: Can I cancel anytime?**
A: Yes! You can cancel your subscription anytime from Profile → Manage Account. You'll keep access until the end of your current billing period.

**Q: What happens to my data if I cancel?**
A: All your data is saved (workouts, recipes, measurements). You just can't access premium features. If you re-subscribe, everything is still there.

**Q: Can I change from monthly to annual?**
A: Yes, contact support or cancel your current plan and re-subscribe with annual billing.

**Q: I cancelled during the trial - can I get another trial?**
A: Trials are limited to one per user. If you want premium access again, you'll need to subscribe (£12.99/month or £129.99/year).

**Q: Why do I still see locks after starting trial?**
A: Try force-closing the app and reopening. The subscription status should refresh automatically. If still locked, contact support.

---

## End of Document

**Document Version:** 1.0  
**Last Updated:** January 11, 2026  
**App Version:** Latest Production Build  
**Questions?** Contact: [support email]
