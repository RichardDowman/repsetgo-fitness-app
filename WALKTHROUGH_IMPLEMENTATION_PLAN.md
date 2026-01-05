# RepSetGo App Walkthrough Implementation Plan

## 🎯 Core Principles

### **Conditional Visibility Rules**
1. **Subscription Tier Awareness**: Only show tooltips for features the user can access
2. **First-Time Only**: Don't annoy returning users
3. **Progressive Disclosure**: Show tips when features become relevant
4. **User Control**: "Skip Tutorial" and "Show Tips" toggle in settings

---

## 📋 Feature Status (from CSV Review)

### ✅ Features That Exist:
- Servings scaler in recipe detail
- Weekly streak system (3+ workouts/week goal)
- Templates library
- Exercise library with 109+ exercises
- RepSetGo signature workouts
- Modifier buttons (dropsets, supersets)
- Cookbook storage
- QR scanner for food logging
- Body measurements tracking
- Badge progress bars

### ❌ Features NOT Implemented Yet:
- Water tracker (mentioned in CSV but doesn't exist)
- Grocery list pricing estimate (planned feature)
- AI Smart goal suggestions (planned feature)

### 🔒 Subscription-Gated Features:
- Professional Programs (5 programs - Premium only?)
- AI Meal Generation (RepSetGo Prep Chef - needs verification)
- Advanced analytics (if any)

---

## 🛠️ Technical Implementation

### **Step 1: Install Walkthrough Library**
```bash
npx expo install react-native-walkthrough-tooltip
```

### **Step 2: Create WalkthroughContext**
```typescript
// src/contexts/WalkthroughContext.tsx
interface WalkthroughState {
  completed: Set<string>;
  enabled: boolean;
  currentStep: string | null;
}

const WalkthroughContext = React.createContext<WalkthroughContextValue>(null);

// Store in AsyncStorage
// Key: 'walkthrough_completed_steps'
// Value: JSON array of completed step IDs
```

### **Step 3: Create Smart Tooltip Component**
```typescript
// src/components/SmartTooltip.tsx
interface SmartTooltipProps {
  id: string; // Unique ID from CSV
  title: string;
  description: string;
  type: 'tooltip' | 'modal';
  priority: 1 | 2 | 3 | 4 | 5;
  requiresSubscription?: 'basic' | 'pro'; // NEW!
  visible?: boolean; // External control for conditional features
  children: React.ReactNode;
}

// Logic:
// 1. Check if user has seen this tip (AsyncStorage)
// 2. Check if walkthrough is enabled (settings)
// 3. Check subscription tier if required
// 4. Check custom visibility prop
// 5. Show tooltip if all checks pass
```

### **Step 4: Subscription Tier Detection**
```typescript
// src/hooks/useSubscriptionTier.ts
export const useSubscriptionTier = () => {
  const { user } = useAuth();
  
  // Check user.subscription_tier from profile
  return {
    isFree: !user?.subscription_tier || user.subscription_tier === 'free',
    isBasic: user?.subscription_tier === 'basic',
    isPro: user?.subscription_tier === 'pro',
    hasAccess: (requiredTier: string) => {
      // Logic to check tier hierarchy
    }
  };
};
```

---

## 📝 Updated Walkthrough Definitions

### **High Priority (Must Show on First Launch)**

#### Home Screen
```typescript
<SmartTooltip
  id="home_quick_actions"
  title="Quick Start"
  description="Tap these shortcuts to quickly log workouts, meals, or check progress"
  type="tooltip"
  priority={1}
>
  <View style={styles.actionsGrid}>...</View>
</SmartTooltip>

<SmartTooltip
  id="home_streak_card"
  title="Build Your Streak"
  description="Complete your weekly workout goal (default 3x per week) to build your streak. Rest days are built in - you don't need to workout every day!"
  type="tooltip"
  priority={2}
>
  <Card>...</Card>
</SmartTooltip>
```

#### Workouts Tab
```typescript
<SmartTooltip
  id="workouts_templates"
  title="Your Custom Library"
  description="Access all of your saved templates to jump back into your favourite workouts"
  type="tooltip"
  priority={2}
>
  <Button>Templates</Button>
</SmartTooltip>

<SmartTooltip
  id="workouts_repsetgo"
  title="Signature Workouts"
  description="Import one of our unique RepSetGo workouts including unique dropset and superset workouts"
  type="tooltip"
  priority={2}
>
  <Button>RepSetGo</Button>
</SmartTooltip>
```

#### Nutrition Tab
```typescript
<SmartTooltip
  id="nutrition_ai_chef"
  title="RepSetGo Prep Chef"
  description="Generate personalised recipes based on your preferences and goals"
  type="modal"
  priority={1}
  requiresSubscription="pro" // CONDITIONAL!
  visible={isPro} // Only show if user has Pro
>
  <Button>Generate Meal</Button>
</SmartTooltip>

<SmartTooltip
  id="nutrition_qr_scanner"
  title="Quick Food Logging"
  description="Log meals manually or use the QR scanner to access over 2+ million foods. You can also log complete meals from your cookbook recipes"
  type="tooltip"
  priority={2}
>
  <Button>Add Meal</Button>
</SmartTooltip>

// REMOVE: Water tracker (doesn't exist)
```

#### Achievements Tab
```typescript
<SmartTooltip
  id="achievements_badges"
  title="79 Badges to Earn"
  description="Unlock achievements across workouts, strength, cardio, nutrition, and flexibility"
  type="tooltip"
  priority={1}
>
  <View>Badge Grid</View>
</SmartTooltip>

<SmartTooltip
  id="achievements_progress"
  title="Almost There!"
  description="See your progress towards locked badges"
  type="tooltip"
  priority={2}
>
  <ProgressBar />
</SmartTooltip>
```

---

## 🔧 Settings Integration

### Profile Screen Settings
```typescript
// Add to ProfileScreen.tsx
<List.Item
  title="Show Tutorial Tips"
  description="Display helpful tooltips for features"
  right={() => (
    <Switch
      value={walkthroughEnabled}
      onValueChange={toggleWalkthrough}
    />
  )}
/>

<List.Item
  title="Reset Tutorial"
  description="Show all tips again from the beginning"
  onPress={resetWalkthrough}
/>
```

---

## 🎨 Styling Guidelines

### Tooltip Design
```typescript
const styles = StyleSheet.create({
  tooltip: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    maxWidth: 280,
  },
  tooltipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  tooltipDescription: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  tooltipArrow: {
    borderTopColor: COLORS.primary,
  },
});
```

### Modal Design
```typescript
// For important features (priority 1)
<Modal>
  <Card>
    <Icon /> {/* Feature icon */}
    <Title>{title}</Title>
    <Description>{description}</Description>
    <Button>Got It!</Button>
    <TextButton>Skip Tutorial</TextButton>
  </Card>
</Modal>
```

---

## 📊 Analytics Tracking

### Track Walkthrough Effectiveness
```typescript
// Log when tooltips are shown
trackEvent('walkthrough_shown', {
  tooltip_id: id,
  screen: currentScreen,
  user_tier: subscriptionTier,
});

// Log when user dismisses
trackEvent('walkthrough_dismissed', {
  tooltip_id: id,
  method: 'tap' | 'skip_all',
});

// Log when user disables walkthrough
trackEvent('walkthrough_disabled', {
  tooltips_seen: completedCount,
  total_tooltips: totalCount,
});
```

---

## 🚀 Implementation Phases

### Phase 1: Foundation (2 hours)
- [ ] Install tooltip library
- [ ] Create WalkthroughContext
- [ ] Create SmartTooltip component
- [ ] Add subscription tier detection
- [ ] Add AsyncStorage persistence

### Phase 2: High Priority Tips (2 hours)
- [ ] Home screen (3 tooltips)
- [ ] Workouts tab (3 tooltips)
- [ ] Nutrition tab (2 tooltips)
- [ ] Achievements tab (2 tooltips)

### Phase 3: Medium Priority Tips (1 hour)
- [ ] Progress tab (3 tooltips)
- [ ] Goals tab (3 tooltips)
- [ ] Profile tab (3 tooltips)

### Phase 4: Settings & Polish (1 hour)
- [ ] Add settings toggle
- [ ] Add reset functionality
- [ ] Add "Skip Tutorial" button
- [ ] Test all conditional visibility
- [ ] Analytics integration

**Total Time: ~6 hours**

---

## ⚠️ Critical Implementation Notes

### Subscription Tier Checks
```typescript
// ALWAYS check before showing premium features
const showPremiumTip = isPro && walkthroughEnabled && !hasSeenTip('tooltip_id');

// Example: AI Meal Generator
if (isPro) {
  return (
    <SmartTooltip id="nutrition_ai_chef" ...>
      <Button>Generate Meal</Button>
    </SmartTooltip>
  );
} else {
  return (
    <Button disabled>Generate Meal (Pro Only)</Button>
  );
}
```

### Avoid Showing Non-Existent Features
```typescript
// REMOVE from walkthrough:
// - Water tracker (doesn't exist)
// - Pricing estimate (not built yet)
// - AI Smart goal suggestions (not built yet)

// These can be added when features are implemented
```

### Rest Day Explanation
```typescript
// Update streak tooltip with clear explanation
const streakDescription = `
  Complete your weekly workout goal (default 3x per week) to maintain your streak.
  Rest days are important and built into the system - you don't need to workout every day!
  Your goal: ${weeklyWorkoutGoal} workouts per week
  This week: ${workoutsThisWeek} of ${weeklyWorkoutGoal} complete
`;
```

---

## ✅ Success Criteria

- [ ] New users see 10-15 key tooltips on first use
- [ ] Tooltips only show for features the user can access
- [ ] Users can disable/enable walkthrough easily
- [ ] No tooltips for non-existent features
- [ ] Clear explanation of streak system (weekly goal, rest days)
- [ ] Analytics show tooltip engagement rates
- [ ] No performance impact (tooltips lazy load)
