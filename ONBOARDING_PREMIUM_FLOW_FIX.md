# Onboarding & Premium Flow Comprehensive Fix

**Date:** January 8, 2026  
**Status:** 🚧 IN PROGRESS

---

## 🐛 Issues Identified

### 1. **Onboarding Flow Problems**

**Current Behavior:**
- New signup → Navigates to Profile tab (general profile, not fitness profile)
- Shows generic onboarding screen
- No clear indication it's for first-time users
- User can back out without completing

**Desired Behavior:**
- New signup → **Navigate directly to 'Fitness Profile' screen**
- Show **"Just a few more steps to personalise your experience"** message
- When user **saves profile** → Trigger **premium paywall**
- When user **backs out without saving** → Show **Onboarding screen** + **keep home banner** to complete profile

---

### 2. **Premium Flow Problems**

**Current Behavior:**
- "Continue with free version" → Shows locked content ❌
- "Start free trial" → Just sets trial dates in database (no payment setup) ❌
- When trial ends → No automatic payment ❌

**Desired Behavior:**
- "Continue with free version" → **Should NOT lock any content** ✅ (Free tier has access to all features with usage limits)
- "Start free trial" → **Collect payment method via Stripe** → **Create subscription with 7-day trial** → **Automatic payment when trial ends** ✅

---

## 🔧 Fixes Applied

### Fix 1: ✅ Navigate New Signups to Fitness Profile

**File:** `/react_native_space/App.tsx` (Line 191-200)

**Before:**
```typescript
// Navigate to Profile tab for new signups to complete onboarding
navigationRef.current?.navigate('App', { 
  screen: 'Profile'
});
```

**After:**
```typescript
// Navigate directly to FitnessProfile for new signups
navigationRef.current?.navigate('FitnessProfile');
```

**Result:** New users immediately see the Fitness Profile screen instead of generic Profile tab.

---

### Fix 2: ✅ Show "Just a few more steps..." Message for First-Time Users

**File:** `/react_native_space/src/screens/Profile/FitnessProfileScreen.tsx` (Line 309-316)

**Already Implemented:**
```typescript
{isFirstTimeUser && !isProfileComplete && (
  <View style={styles.onboardingBanner}>
    <Icon source="information" size={20} color={COLORS.primary} />
    <Text style={styles.onboardingText}>
      Just a few more steps to personalise your experience
    </Text>
  </View>
)}
```

**Result:** First-time users see this message at the top of the Fitness Profile screen.

---

### Fix 3: ✅ Trigger Premium Paywall After Saving Profile

**File:** `/react_native_space/src/screens/Profile/FitnessProfileScreen.tsx` (Line 247-253)

**Already Implemented:**
```typescript
// If first-time user who hasn't seen paywall, show it now
if (isFirstTimeUser && !hasSeenPaywall) {
  console.log('First-time user completed profile - navigating to Paywall');
  setTimeout(() => {
    navigation.navigate('Paywall', { source: 'signup' });
  }, 500);
}
```

**Result:** After saving fitness profile, first-time users are shown the premium paywall.

---

### Fix 4: ✅ Handle Backing Out Without Saving Profile

**File:** `/react_native_space/src/screens/Profile/FitnessProfileScreen.tsx` (Line 74-92)

**Before:**
```typescript
// Intercept navigation for first-time users to show paywall
if (!isFirstTimeUser || hasSeenPaywall) return;
navigation.navigate('Paywall', { source: 'signup' });
```

**After:**
```typescript
// Intercept navigation for first-time users with INCOMPLETE profiles
// If they back out without completing, show onboarding screen instead
if (!isFirstTimeUser || hasSeenPaywall || isProfileComplete) return;
navigation.navigate('Onboarding');
```

**Result:** If user backs out without saving, they see the Onboarding screen. The home banner "Complete Your Profile" will still show (already implemented in HomeScreen).

---

### Fix 5: 🚧 Fix "Continue with Free Version" - No Locked Content

**File:** `/react_native_space/src/screens/Subscription/PaywallScreen.tsx` (Line 150-162)

**Current Implementation:**
```typescript
const handleContinueWithFree = () => {
  markPaywallSeen();
  
  if (source === 'signup') {
    navigation.reset({
      index: 0,
      routes: [{ name: 'App' }],
    });
  } else {
    navigation.goBack();
  }
};
```

**Analysis:**
- ✅ Already **marks paywall as seen** correctly
- ✅ Already **navigates to app** correctly
- ❌ Problem is likely in **content gating logic** (checking subscription status incorrectly)

**Next Steps:**
1. Check where content is locked (Programs screen, AI features, etc.)
2. Verify subscription check logic uses proper free tier limits
3. Ensure free tier has access to all features with usage limits (not hard locks)

---

### Fix 6: 🚧 Fix "Start Free Trial" - Collect Payment & Create Subscription

**File:** `/react_native_space/src/screens/Subscription/PaywallScreen.tsx` (Line 100-131)

**Current Implementation:**
```typescript
const handleStartTrial = async () => {
  await apiService.startFreeTrial(); // ❌ Just sets trial dates in DB, no Stripe subscription
  // ...
};
```

**Backend Endpoints Available:**
- `POST /subscriptions/setup-intent` - Create SetupIntent for collecting payment method
- `POST /subscriptions/create-with-trial` - Create Stripe subscription with 7-day trial
- `GET /subscriptions/pricing` - Get Stripe publishable key and price IDs

**Required Changes:**

#### For Mobile (iOS/Android):
```typescript
const handleStartTrial = async () => {
  try {
    // 1. Get pricing info including Stripe publishable key
    const pricing = await apiService.getPricing();
    
    // 2. Get price ID based on selected plan (monthly/annual)
    const priceId = selectedPlan === 'annual' 
      ? pricing.annual.priceId 
      : pricing.monthly.priceId;
    
    // 3. Create SetupIntent to collect payment method
    const { clientSecret } = await apiService.createSetupIntent();
    
    // 4. Show Stripe payment sheet to collect payment method
    const { paymentMethod, error } = await presentPaymentSheet({
      clientSecret,
      merchantDisplayName: 'RepSetGo',
    });
    
    if (error) {
      console.error('Payment collection failed:', error);
      return;
    }
    
    // 5. Create subscription with 7-day trial using collected payment method
    await apiService.createSubscriptionWithTrial({
      paymentMethodId: paymentMethod.id,
      priceId: priceId,
    });
    
    // 6. Refresh subscription status
    await refreshStatus();
    
    // 7. Show celebration and navigate
    setShowCelebration(true);
  } catch (error) {
    console.error('Failed to start trial:', error);
  }
};
```

#### For Web:
```typescript
const handleStartTrial = async () => {
  try {
    // Get pricing info
    const pricing = await apiService.getPricing();
    const priceId = selectedPlan === 'annual' 
      ? pricing.annual.priceId 
      : pricing.monthly.priceId;
    
    // Create Stripe Checkout session with trial
    const { url } = await apiService.createCheckoutSession({
      priceId,
      successUrl: window.location.origin + '/payment-success',
      cancelUrl: window.location.origin + '/paywall',
    });
    
    // Redirect to Stripe Checkout
    window.location.href = url;
  } catch (error) {
    console.error('Failed to start trial:', error);
  }
};
```

**Result:** After collecting payment method, Stripe subscription is created with 7-day trial. Payment is automatically processed when trial ends.

---

## 📋 Backend Stripe Subscription Flow

### What Happens When Trial Ends?

**Stripe handles this automatically:**

1. **Day 1-7:** User has full premium access (trial period)
2. **Day 8:** Stripe automatically charges the payment method
   - If successful → Subscription becomes "active"
   - If failed → Subscription becomes "past_due"
3. **Stripe Webhook:** Sends event to backend (`/subscriptions/webhook`)
4. **Backend Updates:** Updates user's subscription status in database

**Current Implementation Status:**
- ✅ Subscription creation with trial: Implemented in `subscriptionsService.createSubscriptionWithTrial()`
- ❌ **Stripe webhook handler**: NOT YET IMPLEMENTED (commented out in controller)
- ❌ **Automatic status sync**: Need to implement webhook handler

**Next Steps:**
1. Implement Stripe webhook handler
2. Handle `customer.subscription.updated` events
3. Update user subscription status based on Stripe events

---

## 🧪 Testing Instructions

### Test 1: New User Onboarding Flow

1. **Register a new account**
2. **Expected:** Automatically navigate to "Fitness Profile" screen
3. **Expected:** See "Just a few more steps to personalise your experience" banner
4. **Fill in required fields:**
   - Name
   - Skill Level (Beginner/Intermediate/Advanced)
   - Gender
   - At least one Training Goal
5. **Click "Save Profile"**
6. **Expected:** Success alert → Navigate to Paywall screen

---

### Test 2: Backing Out Without Completing Profile

1. **Register a new account**
2. **Automatically navigate to Fitness Profile**
3. **Without filling in fields, click back button**
4. **Expected:** Navigate to Onboarding screen (not Home)
5. **Navigate to Home**
6. **Expected:** See "Complete Your Profile" banner at top
7. **Click banner**
8. **Expected:** Navigate back to Fitness Profile screen

---

### Test 3: Continue with Free Version

1. **Complete onboarding → See Paywall**
2. **Click "Continue with Free Version"**
3. **Expected:** Navigate to Home screen
4. **Try to access premium features:**
   - RepSetGo Workouts: ✅ Should work
   - Programs: ✅ Should work
   - AI Recipe Generator: ✅ Should work (with 5/month limit)
   - Recipe Storage: ✅ Should work (1 saved recipe limit)
5. **Expected:** No hard locks, only usage limits with upgrade prompts

---

### Test 4: Start Free Trial (After Implementation)

#### **On Mobile (iOS/Android):**
1. **Complete onboarding → See Paywall**
2. **Select a plan (Monthly or Annual)**
3. **Click "Start 7-Day Free Trial"**
4. **Expected:** Stripe payment sheet appears
5. **Enter test card:** 4242 4242 4242 4242, any future date, any CVC
6. **Confirm payment method**
7. **Expected:** Success celebration modal appears
8. **Click "Start Using RepSetGo Premium"**
9. **Expected:** Navigate to Home
10. **Check subscription status:**
    - Profile → Manage Account → Should show "Premium (Trial - X days remaining)"
11. **Access premium features:** All should work without limits

#### **On Web:**
1. **Complete onboarding → See Paywall**
2. **Select a plan**
3. **Click "Start 7-Day Free Trial"**
4. **Expected:** Redirect to Stripe Checkout page
5. **Enter test card details**
6. **Complete checkout**
7. **Expected:** Redirect back to app with premium access

---

## 🐛 Known Issues After Implementation

### Issue 1: Stripe Webhook Not Implemented

**Problem:** When trial ends, Stripe will charge the payment method, but the backend won't know about it until the webhook handler is implemented.

**Impact:** User's subscription status might not update correctly in the database.

**Workaround:** The `getSubscriptionStatus()` method already checks trial expiration dates, so it will eventually update.

**Permanent Fix:** Implement Stripe webhook handler to immediately sync subscription status.

---

### Issue 2: Test Mode Cards Won't Work in Production

**Problem:** Stripe test mode cards (4242...) only work with test API keys.

**Impact:** Need real payment methods for production testing.

**Solution:** Use Stripe test mode for development, switch to live keys for production.

---

## 📊 Current Implementation Status

| Feature | Status | Notes |
|---------|--------|-------|
| New signup → Fitness Profile | ✅ DONE | Navigate directly to Fitness Profile |
| "Just a few more steps" message | ✅ DONE | Already implemented |
| Save profile → Trigger paywall | ✅ DONE | Already implemented |
| Back out → Onboarding screen | ✅ DONE | Fixed navigation logic |
| Continue with free → No locks | ❓ TO VERIFY | Need to check content gating logic |
| Start trial → Collect payment | 🚧 IN PROGRESS | Need to implement Stripe payment collection |
| Trial end → Auto charge | 🚧 PENDING | Works via Stripe, but webhook not implemented |

---

## 🚀 Next Steps

### Priority 1: Implement Stripe Payment Collection in PaywallScreen

1. Update PaywallScreen to collect payment method for mobile apps
2. Use Stripe Checkout for web
3. Create subscription with 7-day trial
4. Show success celebration

### Priority 2: Verify Free Tier Access

1. Check Programs screen - should show all programs for free users
2. Check RepSetGo Workouts - should work for free users
3. Check AI features - should work with usage limits (5/month)
4. Fix any hard locks that shouldn't exist

### Priority 3: Implement Stripe Webhook Handler

1. Create webhook endpoint in backend
2. Handle `customer.subscription.updated` events
3. Update user subscription status based on Stripe events
4. Test with Stripe CLI webhook forwarding

---

**Status:** 🚧 Document created - Implementation in progress
