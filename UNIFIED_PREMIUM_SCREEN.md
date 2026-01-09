# Unified Premium Subscription Screen

## Overview
Merged PaywallScreen and PremiumUpgradeScreen into ONE cohesive premium upgrade experience.

---

## Problem Before

**Confusing dual-screen flow**:
1. User sees PaywallScreen → selects plan → clicks "Start Trial"
2. User taken to PremiumUpgradeScreen → selects plan AGAIN → enters payment → clicks "Start Trial"

**Issues**:
- Redundant plan selection (2 times)
- Disconnected user experience
- Users confused about which screen to trust
- Extra navigation step
- Poor conversion rate

---

## Solution After

**ONE unified screen**:
1. User sees premium benefits
2. User selects plan (monthly/annual)
3. User enters payment details (mobile only)
4. User checks terms & conditions
5. User clicks "Start 7-Day Free Trial" → DONE!

**Benefits**:
- ✅ Single cohesive experience
- ✅ All information in one place
- ✅ No redundant selections
- ✅ Professional checkout flow
- ✅ Higher conversion rate

---

## Screen Structure

### PaywallScreen.tsx (UNIFIED)

**1. Header**
- Premium logo
- Subtitle: "Unlock your full potential with unlimited access"
- 7-Day Free Trial badge

**2. Premium Features (9 benefits)**
- RepSetGo Workouts
- Professional Programs
- AI Smart Goal Suggestions
- Exercise Progression Tracking
- Unlimited Prep Chef Meals
- 7-Day Meal Planner
- Unlimited Recipe Storage
- Unlimited Workout Templates
- Unlimited History

**3. Plan Selection**
- **Monthly first** (£12.99/month)
- **Annual second** (£129.99/year with "SAVE 17%" badge)
- Nice radio button selection
- Selected plan highlighted with blue border

**4. Payment Details (Mobile Only)**
- Stripe CardField for entering card
- Helper text: "You won't be charged during your 7-day trial"
- "Secured by Stripe" badge
- Only shown on iOS/Android, not web

**5. Terms & Conditions**
- Checkbox with "I accept the Terms & Conditions"
- Terms link opens in browser
- Required to proceed

**6. Trial Information**
- Info box showing:
  - Amount to be charged after trial
  - Trial end date (7 days from now)
  - "Cancel anytime" reminder
- Updates dynamically based on selected plan

**7. CTA Button**
- **Web**: "Start 7-Day Free Trial" → Shows dialog about native app store
- **Mobile**: Processes Stripe payment + creates subscription
- Shows "Processing..." state during payment
- Disabled while processing

**8. Footer**
- "Cancel anytime. No questions asked."
- "Continue with Free Version" button
- Free tier limitations (for transparency)

---

## User Flow Comparison

### Before (2 screens):
```
PaywallScreen
  ↓ Select Annual/Monthly
  ↓ Click "Start Trial"
PremiumUpgradeScreen
  ↓ Select Annual/Monthly AGAIN?
  ↓ Enter card details
  ↓ Check terms
  ↓ Click "Start Trial" AGAIN
  ↓ Success!
```

### After (1 screen):
```
PaywallScreen (Unified)
  ↓ See benefits
  ↓ Select Monthly/Annual
  ↓ Enter card (mobile)
  ↓ Check terms
  ↓ Click "Start Trial"
  ↓ Success!
```

---

## Technical Implementation

### State Management
```typescript
const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('monthly');
const [loading, setLoading] = useState(true);
const [processing, setProcessing] = useState(false);
const [acceptedTerms, setAcceptedTerms] = useState(false);
const [cardComplete, setCardComplete] = useState(false);
const [pricing, setPricing] = useState<any>(null);
```

### Payment Processing (Mobile)
```typescript
1. Create SetupIntent (backend)
2. Confirm card with Stripe (stripeHook.confirmSetupIntent)
3. Create subscription with trial (backend API)
4. Mark paywall as seen
5. Show success message
6. Navigate to app
```

### Web Behavior
- No card field shown (not available on web)
- Button shows dialog: "In production, subscriptions will be handled through Apple App Store or Google Play Store"
- Allows testing without Stripe
- Simulates flow for development

---

## Files Modified

1. **PaywallScreen.tsx** (MERGED)
   - Added Stripe imports (conditional)
   - Added payment state variables
   - Added payment processing logic
   - Added CardField (mobile only)
   - Added Terms & Conditions checkbox
   - Added trial info box
   - Reordered plans (Monthly first)
   - Updated button to process payment

2. **UpgradeModal.tsx**
   - Changed navigation to always go to `Paywall`
   - Removed platform-specific navigation logic
   - Simplified to single navigation path

3. **PremiumUpgradeScreen.tsx**
   - No longer used in upgrade flow
   - Can be removed or kept for reference
   - UpgradeModal no longer navigates here

---

## Key Features

### Dynamic Trial End Date
```typescript
new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
```

### Plan-Specific Pricing
- Monthly: £12.99/month
- Annual: £129.99/year (£10.83/month)
- Dynamically updates trial info box

### Platform-Specific Behavior
- **Web**: Shows benefits + plan selection, simulates checkout
- **Mobile**: Full Stripe payment flow with card input

### Error Handling
- "Terms Required" if terms not checked
- "Card Required" if card not complete (mobile)
- "Payment Error" if Stripe fails
- "Error" for other failures

---

## Styling

### Design System
- **Primary Color**: COLORS.primary (blue)
- **Success Badge**: Green "SAVE 17%"
- **Radio Buttons**: Custom circular design
- **Cards**: White with borders, blue highlight when selected
- **Info Boxes**: Light blue background
- **Secure Badges**: Lock icon + "Secured by Stripe"

### Responsive
- Works on all screen sizes
- ScrollView for long content
- Proper padding and spacing
- Touch targets ≥44pt

### Animations
- Smooth fade-in animation on load
- 1.2 second duration
- Native driver for performance

---

## Testing Checklist

- [ ] Monthly plan shown first
- [ ] Annual plan shown second
- [ ] "SAVE 17%" badge on annual
- [ ] All 9 premium features visible
- [ ] Card field appears on mobile
- [ ] Card field hidden on web
- [ ] Terms checkbox works
- [ ] Terms link opens browser
- [ ] Trial date calculates correctly
- [ ] Button disabled without terms
- [ ] Button disabled without card (mobile)
- [ ] Button shows "Processing..." state
- [ ] Success message appears
- [ ] Navigation works after success
- [ ] "Continue with Free" works
- [ ] Free tier info visible

---

## Production Notes

### Native App Store Integration
When publishing to App Store and Google Play:
1. Replace Stripe flow with native in-app purchases
2. Use StoreKit (iOS) and Google Play Billing (Android)
3. Backend receives webhooks from Apple/Google
4. Backend activates premium access
5. No PCI compliance needed
6. Apple/Google handle all payment processing

### Current Implementation
- **Dev/Testing**: Uses Stripe for payment processing
- **Production**: Will use native app store subscriptions
- Web version shows informative dialog for testing

---

## Benefits of Unified Screen

### For Users
- ✅ Clearer upgrade path
- ✅ All information in one place
- ✅ Fewer steps to subscribe
- ✅ Professional checkout experience
- ✅ Transparent pricing and terms

### For Business
- ✅ Higher conversion rate
- ✅ Reduced cart abandonment
- ✅ Better user experience
- ✅ Clearer value proposition
- ✅ Professional brand image

### For Development
- ✅ Single screen to maintain
- ✅ Consistent user flow
- ✅ Easier to test
- ✅ Less code duplication
- ✅ Clearer navigation logic

---

## Summary

Successfully merged PaywallScreen and PremiumUpgradeScreen into ONE professional premium subscription screen.

**Key Changes**:
- ✅ Removed redundant screen
- ✅ Added payment processing to PaywallScreen
- ✅ Monthly shown first (as requested)
- ✅ Professional checkout UI
- ✅ Single button that handles everything
- ✅ Clear trial information
- ✅ Terms & conditions required

**Result**: Clean, professional, single-flow premium upgrade experience that maximizes conversions and user satisfaction.
