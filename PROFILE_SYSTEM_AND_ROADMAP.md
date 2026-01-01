# RepSetGo Profile System Analysis & Roadmap to Completion

## ✅ **Quick Fixes Applied**

1. **Cookbook Icon Color**: Changed from blue to dark grey/black (#424242) to match settings cog
2. **Profile Heading**: Changed from "Profile" to **"My Fitness Profile"**

---

## 🎯 **Profile System Deep Dive**

### **Current Profile Fields:**

#### **1. Basic Info:**
- **Name**: User's display name
- **Email**: Account identifier (cannot be changed)
- **Weight Unit**: kg or lbs preference

#### **2. Fitness Profile (Required):**
- **Skill Level**: `beginner | intermediate | advanced`
- **Gender**: `male | female | other`
- **Training Goals**: Multiple selection from:
  - `strength`
  - `hypertrophy`
  - `endurance`
  - `weight_loss`
  - `general_fitness`
- **Training Styles**: Multiple selection from:
  - `powerlifting`
  - `bodybuilding`
  - `crossfit`
  - `calisthenics`
  - `running`
  - `sports`

#### **3. Optional Fields:**
- **Primary Sport**: Free text field (e.g., "Powerlifting", "Running", "Football")

---

## 🔗 **How Profile Links to App Features**

### **1. Skill Level → Workout Recommendations**
**Current Implementation:**
- RepSetGo workouts are tagged with difficulty: `beginner`, `intermediate`, `advanced`
- System can filter workouts based on user's skill level

**Example:**
- **Beginner** users see: "Full Body Basics", "Beginner Supersets", "Upper/Lower Split"
- **Advanced** users see: "Max Strength Protocol", "Athletic Performance"

### **2. Training Goals → Workout/Program Selection**
**Current Implementation:**
- Workouts tagged with focus areas: `strength`, `hypertrophy`, `athletic`, `endurance`
- Programs designed for specific goals:
  - **Beginner Strength Builder** → `strength` goal
  - **Hypertrophy Builder** → `hypertrophy` goal
  - **Powerlifting Protocol** → `strength` + `powerlifting` style

**Example:**
- User selects goals: `strength` + `hypertrophy`
- System recommends:
  - Workouts: "Power Builder", "Progressive Overload"
  - Programs: "Beginner Strength Builder", "Hypertrophy Builder"

### **3. Training Styles → Content Filtering**
**Current Implementation:**
- Workouts tagged with styles: `powerlifting`, `bodybuilding`, `athletic`, `ppl`
- Used for personalized recommendations

**Example:**
- User selects style: `bodybuilding`
- System prioritizes:
  - "Pump Chaser" (hypertrophy focus)
  - "Push/Pull/Legs - Push Day"
  - Higher volume, isolation exercises

### **4. Primary Sport → Future Sports-Specific Content**
**Future Use Case:**
- **Football players**: Explosive power workouts, agility training
- **Runners**: Endurance focus, leg strength, injury prevention
- **Powerlifters**: Comp-specific lifts, peaking programs
- **Bodybuilders**: Symmetry work, posing practice reminders

**Why It's Valuable:**
- Enables sport-specific workout recommendations
- Can add sport-specific terminology (e.g., "squat" → "back squat (low bar)" for powerlifters)
- Opens door to sport-specific programs in future

### **5. Gender → Nutrition Calculations**
**Current Implementation:**
- TDEE calculation uses different formulas for male/female
- Affects calorie recommendations

### **6. Weight Unit → Display Preferences**
**Current Implementation:**
- All weights displayed in user's preferred unit (kg or lbs)
- Auto-converts between units in backend

---

## 📊 **Current Workout/Program Coverage Analysis**

### **RepSetGo Workouts (11 Total):**

#### **By Difficulty:**
- **Beginner** (3):
  1. Full Body Basics
  2. Introduction to Dropsets
  3. Upper/Lower Split

- **Intermediate** (7):
  1. Power Builder
  2. Progressive Overload
  3. Pump Chaser
  4. Push/Pull/Legs - Push Day
  5. Athletic Performance
  6. Metabolic Conditioning
  7. Beginner Supersets

- **Advanced** (1):
  1. Max Strength Protocol

#### **By Training Goal:**
- **Strength** (4):
  - Power Builder
  - Progressive Overload
  - Max Strength Protocol
  - Full Body Basics

- **Hypertrophy** (5):
  - Pump Chaser
  - Upper/Lower Split
  - Push/Pull/Legs - Push Day
  - Progressive Overload
  - Beginner Supersets

- **Athletic/Explosive** (2):
  - Athletic Performance
  - Metabolic Conditioning

- **Endurance/Conditioning** (1):
  - Metabolic Conditioning

- **General Fitness** (2):
  - Full Body Basics
  - Upper/Lower Split

#### **By Training Style:**
- **Powerlifting** (3):
  - Power Builder
  - Max Strength Protocol
  - Progressive Overload

- **Bodybuilding** (4):
  - Pump Chaser
  - Push/Pull/Legs - Push Day
  - Upper/Lower Split
  - Beginner Supersets

- **CrossFit/Athletic** (2):
  - Athletic Performance
  - Metabolic Conditioning

- **Calisthenics** (0):
  - ❌ **MISSING**

- **Running/Endurance** (1):
  - Metabolic Conditioning (partial)

- **Sports-Specific** (1):
  - Athletic Performance (generic)

### **RepSetGo Programs (3 Total):**

1. **Beginner Strength Builder** (6 weeks)
   - Difficulty: Beginner
   - Goal: Strength foundation
   - Style: General strength training
   - Frequency: 3x/week

2. **Hypertrophy Builder** (6 weeks)
   - Difficulty: Intermediate
   - Goal: Muscle building
   - Style: Bodybuilding
   - Frequency: 4x/week

3. **Powerlifting Protocol** (6 weeks)
   - Difficulty: Advanced
   - Goal: Maximal strength
   - Style: Powerlifting
   - Frequency: 4x/week

---

## ⚠️ **Gap Analysis: What's Missing?**

### **Workout Gaps:**

#### **1. Calisthenics Focus** ❌ **CRITICAL GAP**
**Why it matters:** Users select "calisthenics" as training style but no dedicated workouts

**What we need:**
- Beginner calisthenics progression (push-ups, pull-ups, dips progressions)
- Intermediate bodyweight strength (muscle-ups, handstands, advanced holds)
- Advanced calisthenics skills (planche, front lever, human flag)

#### **2. Running/Endurance** ⚠️ **PARTIAL COVERAGE**
**Why it matters:** Users select "running" but only have 1 metabolic conditioning workout

**What we need:**
- Running-specific strength work (single-leg, plyometrics)
- Endurance circuit training
- Injury prevention for runners

#### **3. Advanced Workouts** ⚠️ **UNDERREPRESENTED**
**Current:** Only 1 advanced workout (Max Strength Protocol)

**What we need:**
- Advanced hypertrophy (volume overload, advanced techniques)
- Advanced athletic performance (Olympic lifting progressions)
- Peaking/deload strategies

#### **4. Weight Loss Focus** ⚠️ **INDIRECT COVERAGE**
**Why it matters:** Users select "weight_loss" goal but workouts don't explicitly target this

**What we need:**
- High-intensity circuit training
- HIIT workouts
- Fat-burning metabolic workouts
- Low-impact options for heavier users

### **Program Gaps:**

#### **1. No Beginner Hypertrophy Program** ❌
**What we need:**
- 6-week beginner muscle-building program
- Simple exercises, manageable volume
- 3-4x/week frequency

#### **2. No Intermediate Strength Program** ❌
**What we need:**
- Bridge between beginner and powerlifting protocol
- 5x5 or Texas Method style
- 3-4x/week frequency

#### **3. No Athletic/Sports Programs** ❌
**What we need:**
- General athletic development
- Sport-specific (football, basketball, MMA, etc.)
- Power and explosiveness focus

#### **4. No Calisthenics Programs** ❌ **CRITICAL**
**What we need:**
- Beginner bodyweight program
- Skill progression program (pull-up to muscle-up)
- Advanced calisthenics program

#### **5. No Weight Loss Programs** ❌
**What we need:**
- Fat loss circuit program
- Beginner-friendly conditioning
- Combined with nutrition guidance

#### **6. No Endurance/Running Programs** ❌
**What we need:**
- Base building endurance
- Running strength companion
- Marathon prep strength program

---

## ✅ **Recommendations: Complete Workout/Program Coverage**

### **Priority 1: Fill Critical Gaps (Essential for Launch)**

#### **Add 4 Calisthenics Workouts:**
1. **Beginner Bodyweight Basics**
   - Push-up/pull-up progressions
   - Dips, rows, squats variations
   - Tags: `calisthenics`, `beginner`, `bodyweight`

2. **Intermediate Calisthenics Strength**
   - Weighted pull-ups, dips
   - L-sits, handstand progressions
   - Tags: `calisthenics`, `intermediate`, `strength`

3. **Advanced Calisthenics Skills**
   - Muscle-up progressions
   - Front lever, planche work
   - Tags: `calisthenics`, `advanced`, `skills`

4. **Calisthenics HIIT Circuit**
   - Burpees, jump squats, mountain climbers
   - High-intensity bodyweight
   - Tags: `calisthenics`, `intermediate`, `conditioning`

#### **Add 3 Weight Loss Workouts:**
1. **Beginner Fat Burner Circuit**
   - Full-body circuits, manageable intensity
   - Tags: `weight_loss`, `beginner`, `circuit`

2. **HIIT Fat Shredder**
   - High-intensity intervals
   - Tags: `weight_loss`, `intermediate`, `hiit`

3. **Low-Impact Conditioning**
   - Joint-friendly options
   - Tags: `weight_loss`, `beginner`, `low_impact`

#### **Add 2 Advanced Workouts:**
1. **Advanced Volume Accumulation**
   - High-volume hypertrophy
   - Tags: `hypertrophy`, `advanced`, `volume`

2. **Olympic Lifting Complex**
   - Clean & jerk, snatch progressions
   - Tags: `athletic`, `advanced`, `explosive`

#### **Add 3 Programs:**
1. **Beginner Bodyweight Program** (4 weeks)
   - Calisthenics progression
   - 3x/week

2. **Fat Loss Circuit Program** (4 weeks)
   - HIIT + strength circuits
   - 4x/week

3. **Intermediate Strength Program** (6 weeks)
   - 5x5 progression
   - 3x/week

---

### **Priority 2: Nice-to-Have (Post-Launch)**

#### **Additional Workouts:**
- Pull Day for PPL split
- Leg Day for PPL split
- More running-specific workouts
- Sport-specific training (football, basketball, etc.)

#### **Additional Programs:**
- Advanced hypertrophy (8-12 weeks)
- Marathon strength companion
- Sport-specific programs

---

## 🗺️ **Complete Roadmap to Launch**

### **PHASE 4: Content Completion** (Current Phase)

**Status:** 🟡 **In Progress**

**What's Needed:**
1. ✅ Profile system (complete)
2. ✅ RepSetGo workouts foundation (11 workouts)
3. ✅ RepSetGo programs foundation (3 programs)
4. ⏳ **Fill workout gaps** (add 9 more workouts)
5. ⏳ **Fill program gaps** (add 3 more programs)
6. ⏳ **Test all profile → content connections**

**Estimated Time:** 2-3 days
- Create 9 new workouts: 1 day
- Create 3 new programs: 1 day
- Testing & refinement: 0.5 day

---

### **PHASE 5: Social Features** (Next)

**Status:** ⏳ **Not Started**

**Features:**
1. **User Profiles (Public)**
   - Profile page with stats
   - Workout history
   - Achievements display

2. **Following System**
   - Follow other users
   - Following/Followers lists
   - Activity feed

3. **Workout Sharing**
   - Share completed workouts
   - Like/comment on workouts
   - Copy others' workouts to journal

4. **Leaderboards**
   - Global PRs by exercise
   - Streak leaderboards
   - Challenge competitions

5. **Challenges**
   - Create/join fitness challenges
   - Track progress vs others
   - Winner badges

**Estimated Time:** 5-7 days

---

### **PHASE 6: Payments & Subscriptions** (Critical for Revenue)

**Status:** ⏳ **Not Started**

**Features:**
1. **Subscription Tiers**
   - **Free Tier**: Basic workouts, limited features
   - **Premium Tier** (£9.99/month): All workouts, programs, nutrition, badges
   - **Coach Tier** (£29.99/month): 1-on-1 coaching access

2. **Payment Integration**
   - Stripe integration (already configured!)
   - Subscription management
   - Billing portal

3. **Feature Gating**
   - Lock premium workouts/programs
   - Limit free tier to 5 workouts/month
   - Paywall for advanced features

4. **Trial Period**
   - 7-day free trial
   - No credit card required

**Estimated Time:** 3-5 days

---

### **PHASE 7: Final Polish & Testing**

**Status:** ⏳ **Not Started**

**Tasks:**
1. **Performance Optimization**
   - Load testing
   - Database query optimization
   - Image/asset optimization

2. **UI/UX Polish**
   - Animation smoothness
   - Loading states
   - Error handling improvements

3. **Comprehensive Testing**
   - End-to-end user flows
   - Edge case testing
   - Cross-platform testing (iOS, Android, Web)

4. **Onboarding Flow**
   - Welcome screens
   - Tutorial overlays
   - Sample workouts

5. **App Store Assets**
   - Screenshots
   - App Store description
   - Privacy policy
   - Terms of service

**Estimated Time:** 3-4 days

---

### **PHASE 8: Publishing**

**Status:** ⏳ **Not Started**

**Tasks:**
1. **iOS App Store Submission**
   - Developer account ($99/year)
   - App review process (3-7 days)
   - App Store listing

2. **Google Play Store Submission**
   - Developer account ($25 one-time)
   - App review process (1-3 days)
   - Play Store listing

3. **Web Deployment**
   - Production domain setup
   - SSL certificates
   - CDN configuration

4. **Backend Deployment**
   - Production database
   - API scaling
   - Monitoring/logging setup

5. **Marketing Launch**
   - Landing page
   - Social media announcement
   - Initial user acquisition

**Estimated Time:** 5-10 days (includes review periods)

---

## 📅 **Timeline Summary**

| Phase | Status | Duration | Start Date | End Date |
|-------|--------|----------|------------|----------|
| **1-3: Foundation** | ✅ Complete | ~3 weeks | Dec 24 | Jan 1 |
| **4: Content Completion** | 🟡 In Progress | 2-3 days | Jan 1 | Jan 4 |
| **5: Social Features** | ⏳ Pending | 5-7 days | Jan 4 | Jan 11 |
| **6: Payments** | ⏳ Pending | 3-5 days | Jan 11 | Jan 16 |
| **7: Polish & Testing** | ⏳ Pending | 3-4 days | Jan 16 | Jan 20 |
| **8: Publishing** | ⏳ Pending | 5-10 days | Jan 20 | Jan 30 |

**Total Time to Launch:** ~25-30 days from now → **End of January 2026**

---

## 🎯 **Immediate Next Steps**

### **Option A: Complete Content First (Recommended)**
**Why:** Ensures app has complete workout/program coverage before launch

1. Create 4 calisthenics workouts
2. Create 3 weight loss workouts
3. Create 2 advanced workouts
4. Create 3 new programs
5. Test all profile → content connections

**Then proceed to:** Phase 5 (Social)

### **Option B: Move to Payments Now**
**Why:** Enables revenue generation immediately, content can be added over time

1. Implement subscription tiers
2. Add Stripe payment flow
3. Gate premium features
4. Launch with existing content
5. Add more workouts/programs post-launch

**Then proceed to:** Phase 7 (Polish) → Phase 8 (Publishing)

---

## 💡 **My Recommendation**

**Go with Option A (Complete Content First)**

Reasons:
1. **User expectations**: Users who select "calisthenics" expect to see calisthenics content
2. **Profile purpose**: All profile fields should have corresponding content
3. **Launch credibility**: Better to launch with complete feature set
4. **Only 2-3 days**: Not a significant delay

**Then skip social features initially** and go straight to payments (Phase 6):
- Social can be added post-launch
- Payments are critical for business model
- Gets to market faster

**Revised Timeline:**
- Phase 4 (Content): Jan 1-4
- Phase 6 (Payments): Jan 4-9
- Phase 7 (Polish): Jan 9-13
- Phase 8 (Publishing): Jan 13-23

**Launch Date:** ~January 23, 2026 🚀

---

## 🔥 **What to Build Next?**

Your call:
1. **Complete workout/program gaps** (2-3 days, comprehensive launch)
2. **Move to payments now** (faster to revenue, add content later)
3. **Add social features first** (community building, slower to revenue)

**What would you prefer?**
