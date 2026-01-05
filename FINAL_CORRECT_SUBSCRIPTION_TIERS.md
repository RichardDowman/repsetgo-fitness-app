# RepSetGo - FINAL CORRECT Subscription Model

## 🎯 **CONFIRMED BY USER - THIS IS ACCURATE**

---

## **FREE TIER**

### **Workouts**
- ✅ **Blank Workouts**: Unlimited custom workouts
- ⚠️ **Saved Templates**: Up to 3 templates (can delete and add new ones)
- ❌ **RepSetGo Workouts**: NO ACCESS (Premium only)
- ❌ **Professional Programs**: NO ACCESS (Premium only)

### **Nutrition**
- ⚠️ **AI Meal Generation**: 5 recipes per month
- ⚠️ **Recipe Storage**: 1 saved recipe only
- ❌ **7-Day Meal Planner**: NO ACCESS (Premium only)
- ⚠️ **Nutrition History**: Last 30 days only (older data hidden)

### **Progress**
- ✅ **Weight Tracking**: Full access
- ✅ **Body Measurements**: Full access
- ⚠️ **Progress History/Graphs**: Last 30 days only
- ❌ **AI Smart Goal Suggestions**: NO ACCESS (Premium only)
- ❌ **Exercise Progression Tracking**: NO ACCESS (Premium only) ✅ EXISTS - button in Progress tab

### **Goals & Achievements**
- ✅ **Goals**: Create and track all goal types
- ✅ **Badges**: Earn all badges
- ✅ **Streaks**: Track weekly streaks

---

## **PREMIUM TIER** (£14.99/month or £149.99/year)

### **Workouts**
- ✅ **Blank Workouts**: Unlimited
- ✅ **Saved Templates**: Unlimited templates
- ✅ **RepSetGo Workouts**: All signature workouts with dropsets/supersets
- ✅ **Professional Programs**: All periodized training programs

### **Nutrition**
- ✅ **AI Meal Generation**: Unlimited recipes
- ✅ **Recipe Storage**: Unlimited saved recipes
- ✅ **7-Day Meal Planner**: Full access with grocery lists
- ✅ **Nutrition History**: Unlimited history (all time)

### **Progress**
- ✅ **Weight Tracking**: Full access
- ✅ **Body Measurements**: Full access
- ✅ **Progress History/Graphs**: Unlimited history (all time)
- ✅ **AI Smart Goal Suggestions**: Personalized recommendations
- ✅ **Exercise Progression Tracking**: Track PRs and progression over time ✅ CONFIRMED EXISTS

### **Goals & Achievements**
- ✅ **Goals**: Create and track all goal types
- ✅ **Badges**: Earn all badges
- ✅ **Streaks**: Track weekly streaks

---

## 📊 **FEATURE COMPARISON TABLE**

| Feature | Free Tier | Premium Tier |
|---------|-----------|-------------|
| **Blank Workouts** | ✅ Unlimited | ✅ Unlimited |
| **Saved Templates** | ⚠️ 3 max | ✅ Unlimited |
| **RepSetGo Workouts** | ❌ None | ✅ All |
| **Professional Programs** | ❌ None | ✅ All |
| **AI Meal Generation** | ⚠️ 5/month | ✅ Unlimited |
| **Recipe Storage** | ⚠️ 1 recipe | ✅ Unlimited |
| **7-Day Meal Planner** | ❌ No | ✅ Yes |
| **Nutrition History** | ⚠️ 30 days | ✅ All time |
| **Weight/Measurements** | ✅ Yes | ✅ Yes |
| **Progress History** | ⚠️ 30 days | ✅ All time |
| **AI Goal Suggestions** | ❌ No | ✅ Yes |
| **Exercise Progression** | ❌ No | ✅ Yes |
| **Goals & Badges** | ✅ All | ✅ All |
| **Exercise Library** | ✅ All exercises | ✅ All exercises |

---

## 🚨 **WHAT NEEDS TO BE FIXED**

### **Currently WRONG (Free users can access Premium features):**

1. ❌ **RepSetGo Workouts** - Free users can access (should be blocked)
2. ❌ **Professional Programs** - Free users can access (should be blocked)
3. ❌ **AI Smart Goal Suggestions** - Free users can see banner (should be hidden)
4. ❌ **7-Day Meal Planner** - Free users can access (should be blocked)
5. ❌ **Exercise Progression** - Free users can access button (should be hidden/locked)
6. ❌ **Template Limit** - No enforcement of 3-template limit
7. ❌ **Nutrition History** - Shows all history (should show 30 days only)
8. ❌ **Progress History** - Shows all history (should show 30 days only)

---

## 🛠️ **IMPLEMENTATION PLAN**

### **Phase 1: Critical Feature Gates** (~4-5 hours) ⚠️ HIGHEST PRIORITY

**Why First**: Free users are getting Premium features for free - direct revenue loss!

#### **1. Gate RepSetGo Workouts Button**
**File**: `WorkoutsScreen.tsx`
```typescript
import { useSubscription } from '../contexts/SubscriptionContext';

const { isPremium, isTrial } = useSubscription();
const hasPremiumAccess = isPremium || isTrial;

// In render:
<TouchableOpacity
  style={styles.optionCard}
  onPress={() => {
    if (hasPremiumAccess) {
      navigation.navigate('RepSetGoWorkouts');
    } else {
      navigation.navigate('Paywall', { source: 'repsetgo_workouts' });
    }
  }}
>
  <View style={styles.optionContent}>
    <Text style={styles.optionTitle}>RepSetGo Workouts</Text>
    <Text style={styles.optionDescription}>Signature training protocols</Text>
    {!hasPremiumAccess && (
      <View style={styles.lockBadge}>
        <Icon name="lock" size={16} color="#FFF" />
        <Text style={styles.lockText}>Premium</Text>
      </View>
    )}
  </View>
</TouchableOpacity>
```

#### **2. Gate Professional Programs**
**File**: `WorkoutsScreen.tsx`
```typescript
// Same pattern as RepSetGo
<TouchableOpacity
  onPress={() => {
    if (hasPremiumAccess) {
      navigation.navigate('Programs');
    } else {
      navigation.navigate('Paywall', { source: 'programs' });
    }
  }}
>
  {/* Programs content with lock badge if free */}
</TouchableOpacity>
```

#### **3. Gate AI Smart Goal Suggestions**
**File**: `EnhancedGoalsScreen.tsx` (line ~508)
```typescript
const { isPremium, isTrial } = useSubscription();
const hasPremiumAccess = isPremium || isTrial;

// Only show Smart Suggestions banner if premium
{hasPremiumAccess && suggestions.length > 0 && (
  <Card style={[styles.notificationCard, styles.suggestionCard]}>
    {/* Smart Suggestions content */}
  </Card>
)}

// Show upgrade prompt for free users
{!hasPremiumAccess && (
  <Card style={styles.upgradeCard}>
    <Card.Content>
      <View style={styles.upgradeHeader}>
        <Icon source="lightbulb-outline" size={32} color={COLORS.primary} />
        <Text style={styles.upgradeTitle}>Unlock AI Smart Suggestions</Text>
      </View>
      <Text style={styles.upgradeDescription}>
        Get personalized goal recommendations based on your workout history
      </Text>
      <Button
        mode="contained"
        onPress={() => navigation.navigate('Paywall', { source: 'goal_suggestions' })}
      >
        Upgrade to Premium
      </Button>
    </Card.Content>
  </Card>
)}
```

#### **4. Gate 7-Day Meal Planner**
**File**: `NutritionScreen.tsx`
```typescript
<TouchableOpacity
  onPress={() => {
    if (hasPremiumAccess) {
      navigation.navigate('MealPlanner');
    } else {
      navigation.navigate('Paywall', { source: 'meal_planner' });
    }
  }}
>
  <View>
    <Text>7-Day Meal Planner</Text>
    {!hasPremiumAccess && (
      <View style={styles.lockBadge}>
        <Icon name="lock" />
        <Text>Premium</Text>
      </View>
    )}
  </View>
</TouchableOpacity>
```

#### **5. Gate Exercise Progression Button**
**File**: `ProgressScreen.tsx`
```typescript
const { isPremium, isTrial } = useSubscription();
const hasPremiumAccess = isPremium || isTrial;

// In render (where Exercise Progression button appears):
<TouchableOpacity
  style={styles.progressionButton}
  onPress={() => {
    if (hasPremiumAccess) {
      navigation.navigate('ExerciseProgression');
    } else {
      navigation.navigate('Paywall', { source: 'exercise_progression' });
    }
  }}
>
  <Text>Exercise Progression</Text>
  {!hasPremiumAccess && (
    <Icon name="lock" size={20} color={COLORS.primary} />
  )}
</TouchableOpacity>
```

**Time**: 4-5 hours (all 5 gates + testing)

---

### **Phase 2: Template Limit Enforcement** (~2-3 hours)

#### **Backend Changes**
**File**: `workouts.service.ts`
```typescript
async saveWorkoutTemplate(userId: string, workoutData: any) {
  // Check if user has premium
  const hasPremium = await this.subscriptionsService.hasPremiumAccess(userId);
  
  if (!hasPremium) {
    // Count existing templates
    const templateCount = await this.prisma.workout_templates.count({
      where: { user_id: userId },
    });
    
    if (templateCount >= 3) {
      throw new ForbiddenException(
        'Free tier limited to 3 saved templates. Upgrade to Premium for unlimited templates.'
      );
    }
  }
  
  // Save template...
}

async getTemplateStats(userId: string) {
  const hasPremium = await this.subscriptionsService.hasPremiumAccess(userId);
  const count = await this.prisma.workout_templates.count({
    where: { user_id: userId },
  });
  
  return {
    templatesUsed: count,
    templatesLimit: hasPremium ? null : 3, // null = unlimited
    canSaveMore: hasPremium || count < 3,
  };
}
```

#### **Frontend Changes**
**File**: `WorkoutsScreen.tsx` or `TemplatesScreen.tsx`
```typescript
const [templateStats, setTemplateStats] = useState(null);

useEffect(() => {
  const fetchStats = async () => {
    const stats = await apiService.getTemplateStats();
    setTemplateStats(stats);
  };
  fetchStats();
}, []);

// Show counter for free users
{templateStats && !hasPremiumAccess && (
  <Text style={styles.templateCounter}>
    {templateStats.templatesUsed} / {templateStats.templatesLimit} Templates
  </Text>
)}

// Show error when limit reached
{!templateStats?.canSaveMore && (
  <Card style={styles.limitCard}>
    <Text>Template limit reached (3/3)</Text>
    <Button onPress={() => navigation.navigate('Paywall')}>
      Upgrade for Unlimited
    </Button>
  </Card>
)}
```

**Time**: 2-3 hours

---

### **Phase 3: History Limits (30-Day Windows)** (~6-8 hours)

#### **Nutrition History Limit**
**File**: `nutrition.service.ts`
```typescript
async getNutritionHistory(userId: string) {
  const hasPremium = await this.subscriptionsService.hasPremiumAccess(userId);
  
  const dateFilter = hasPremium
    ? {} // No filter - all time
    : {
        date: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      };
  
  const meals = await this.prisma.meals.findMany({
    where: {
      user_id: userId,
      ...dateFilter,
    },
    orderBy: { date: 'desc' },
  });
  
  return {
    meals,
    isLimited: !hasPremium,
    daysShown: hasPremium ? null : 30,
  };
}
```

**File**: `NutritionScreen.tsx`
```typescript
{nutritionData?.isLimited && (
  <Card style={styles.limitBanner}>
    <Text>Viewing last 30 days</Text>
    <Button onPress={() => navigation.navigate('Paywall')}>
      Unlock Full History
    </Button>
  </Card>
)}
```

#### **Progress History Limit**
**File**: `ProgressScreen.tsx`
```typescript
// Similar pattern for weight/measurement graphs
const graphData = hasPremiumAccess
  ? allProgressData
  : allProgressData.filter(d => isWithinLast30Days(d.date));

{!hasPremiumAccess && (
  <Text style={styles.limitText}>Showing last 30 days</Text>
)}
```

**Time**: 6-8 hours (both nutrition + progress history)

---

## ⏱️ **TOTAL TIME ESTIMATE**

- **Phase 1** (5 Critical Gates): 4-5 hours ⚠️
- **Phase 2** (Template Limits): 2-3 hours
- **Phase 3** (History Limits): 6-8 hours

**Total**: ~12-16 hours to fix all subscription gates

---

## 🎯 **MY RECOMMENDATION**

### **DO PHASE 1 NOW** (4-5 hours)

**Why**:
- Free users are accessing Premium features = lost revenue
- Quick to implement (just conditional rendering)
- Biggest business impact

**Then**:
1. Privacy Policy (3-4h)
2. Feedback System (2-3h)
3. Admin Panel (5-6h)
4. App Walkthrough (6h)
5. Launch! 🚀

**Post-Launch v1.1**:
- Phase 2 (Template limits)
- Phase 3 (History limits)

---

## 📝 **IMPORTANT NOTES**

1. ✅ Exercise Progression Tracking EXISTS (button in Progress tab)
2. ✅ Don't mention specific numbers ("11 workouts", "5 programs") - say "All RepSetGo Workouts", "All Programs"
3. ✅ AI meal generation limit (5/month) is ALREADY enforced
4. ✅ Recipe storage limit (1 recipe) is ALREADY enforced
5. ❌ Everything else needs gates added

---

## ✅ **READY TO IMPLEMENT**

**Say the word and I'll start with Phase 1: Critical Feature Gates (4-5 hours)**

We'll gate:
1. RepSetGo Workouts
2. Professional Programs  
3. AI Smart Goal Suggestions
4. 7-Day Meal Planner
5. Exercise Progression Tracking

**Then move on to Privacy Policy → Feedback → Admin → Launch!** 🎯
