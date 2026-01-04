# RepSetGo - Final Launch Roadmap

## ✅ COMPLETED FEATURES
- Full auth system (signup, login, onboarding)
- Workout logging (resistance, cardio, stretching) with 109 exercises
- 5 professional programs + RepSetGo workouts
- Progress tracking (weight, measurements, PRs)
- Nutrition tracking + AI meal generation
- 79 badges system with progress tracking
- Goals system
- Profile system with unit preferences
- Stripe subscription system (Basic/Pro tiers)
- Share functionality (workouts, recipes, badges)

---

## 🚧 REMAINING TASKS FOR LAUNCH

### **1. Feedback & Ideas System** ⭐
**Priority**: HIGH (Essential for product improvement)
**Time Estimate**: 2-3 hours

**Backend**:
- Create `feedback` table (user_id, type, category, description, status, created_at)
- Types: Bug Report, Feature Request, General Feedback
- Categories: Workouts, Nutrition, Progress, Goals, UI/UX, Other
- POST `/feedback` endpoint
- GET `/admin/feedback` endpoint (with filters)

**Frontend**:
- Create `FeedbackScreen.tsx` in Profile tab
- Add "Feedback & Ideas" button in ProfileScreen
- Form with type selector, category dropdown, text area
- Success confirmation toast
- Simple, clean UI (Material Design)

**Admin Panel**:
- Feedback management page
- Filter by type/category/status
- Mark as read/in-progress/resolved
- View user details

---

### **2. UK Privacy Policy (GDPR Compliant)** ⭐⭐⭐
**Priority**: CRITICAL (Legal requirement)
**Time Estimate**: 3-4 hours (comprehensive policy)

**Requirements**:
- Full GDPR compliance (UK law)
- Cover: data collection, usage, storage, rights, cookies, third-party services
- Stripe payment data handling
- User rights: access, rectification, erasure, portability
- Contact information for data requests

**Implementation**:
- Create `PrivacyPolicyScreen.tsx`
- Static content (comprehensive legal text)
- Add subtle text hyperlink at bottom of HomeScreen
- Format: "Privacy Policy" in small grey text
- Accessible from all auth screens (signup/login)

**Content Sections**:
1. Data Controller Information
2. What Data We Collect
3. How We Use Your Data
4. Legal Basis for Processing
5. Data Retention
6. Your Rights
7. Third-Party Services (Stripe, Abacus AI)
8. Cookies & Analytics
9. Data Security
10. Changes to Policy
11. Contact Us

---

### **3. Enhanced Admin Panel** ⭐⭐
**Priority**: HIGH (Product analytics & engagement tracking)
**Time Estimate**: 5-6 hours

**Backend Analytics Endpoints**:

**A. User Stats Dashboard**
- GET `/admin/stats/overview`
  - Total users, active users (7/30 days), new users (today/week/month)
  - Subscription breakdown (free/basic/pro)
  - Total workouts logged, avg per user
  - Total meals logged, avg per user
  - Total badges earned

**B. Leaderboards**
- GET `/admin/leaderboards/workouts` (top 50 users by workout count)
- GET `/admin/leaderboards/badges` (top 50 users by badges earned)
- GET `/admin/leaderboards/streaks` (top 50 current streaks)
- GET `/admin/leaderboards/consistency` (most days logged in 30 days)
- Each includes: user name, email, count, last activity

**C. Feature Usage Analytics**
- GET `/admin/analytics/screens` (screen visit counts)
- GET `/admin/analytics/features` (feature usage counts)
  - RepSetGo workouts started
  - Programs enrolled
  - AI meals generated
  - Recipes shared
  - Workouts shared
  - Badges shared

**D. User Activity Details**
- GET `/admin/users/:id/activity` (deep dive on specific user)
  - Workout history graph
  - Badge timeline
  - Subscription history
  - Last 50 actions

**Frontend Admin Panel**:
- Dashboard with cards for key metrics
- Leaderboard tabs (Workouts/Badges/Streaks/Consistency)
- Feature usage charts (bar charts)
- User search with activity drill-down
- Export to CSV functionality

**New Analytics Tracking**:
- Add screen view tracking middleware
- Track key feature interactions:
  - Workout started/completed
  - Program enrolled
  - AI meal generated
  - Recipe/workout/badge shared
  - Goal created/completed

---

### **4. App Walkthrough System** ⭐
**Priority**: MEDIUM (User onboarding UX)
**Time Estimate**: 4-5 hours (after Excel planning)

**Phase A: Excel Source of Truth** (Collaborative Planning)
Create spreadsheet with columns:
- Screen Name
- Feature/Element
- Should Highlight? (Yes/No)
- Highlight Type (Tooltip/Modal/Overlay)
- Title Text
- Description Text
- Priority (1-5)
- Notes

**Phase B: Implementation**
- Install `react-native-walkthrough-tooltip` or similar
- Create `WalkthroughContext` to track progress
- Store completed walkthroughs in AsyncStorage
- Add "Show Tips" toggle in Profile settings
- Implement highlights per Excel decisions

**Walkthrough Triggers**:
- First time opening each screen
- After completing onboarding
- Manual reset from settings

**Example Highlights** (to be refined in Excel):
- Home: "Tap here to start a workout"
- Workouts: "Choose from professional programs or RepSetGo workouts"
- Nutrition: "Generate AI meal ideas or log manually"
- Progress: "Track your weight and measurements"
- Achievements: "Unlock badges by hitting milestones"

---

### **5. PDF Exports** 🔵
**Priority**: LOW (Nice-to-have, defer if needed)
**Time Estimate**: 3-4 hours

**Features**:
- Export recipe to PDF (with ingredients, instructions, macros)
- Export grocery list to PDF (grouped by category)
- Export workout summary to PDF (after completion)
- Export program schedule to PDF (all weeks)

**Library**: `react-native-html-to-pdf` or `@react-pdf/renderer`

---

### **6. AAA Polish** ✨
**Priority**: LOW (Final pre-launch polish)
**Time Estimate**: 4-5 hours
**Status**: DEFER UNTIL END

---

## 📊 IMPLEMENTATION ORDER

### Week 1: Legal & Feedback
1. **Privacy Policy** (Day 1-2) - CRITICAL ⭐⭐⭐
2. **Feedback System** (Day 3) - HIGH ⭐

### Week 2: Analytics & Admin
3. **Enhanced Admin Panel** (Day 4-6) - HIGH ⭐⭐
   - Backend analytics endpoints
   - Leaderboards
   - Feature tracking
   - Frontend admin dashboard

### Week 3: Onboarding & Polish
4. **Excel Walkthrough Planning** (Day 7) - Collaborative
5. **App Walkthrough Implementation** (Day 8-9) - MEDIUM ⭐
6. **PDF Exports** (Day 10, optional) - LOW 🔵
7. **AAA Polish** (Day 11-12) - Final touches ✨

---

## 🎯 LAUNCH CHECKLIST

**Legal & Compliance**:
- [ ] Privacy Policy complete (GDPR compliant)
- [ ] Privacy Policy accessible from all key screens
- [ ] Terms of Service (if needed)
- [ ] Cookie consent (if using analytics cookies)

**User Engagement**:
- [ ] Feedback system live
- [ ] Admin panel with analytics
- [ ] Leaderboards tracking engagement
- [ ] App walkthrough for new users

**Technical**:
- [ ] All endpoints tested
- [ ] Error handling comprehensive
- [ ] Loading states everywhere
- [ ] Offline mode graceful degradation
- [ ] App store assets ready (screenshots, description)

**Optional Pre-Launch**:
- [ ] PDF exports
- [ ] AAA polish animations
- [ ] Beta tester feedback incorporated

---

## 🚀 READY FOR LAUNCH WHEN:
1. ✅ Privacy Policy live
2. ✅ Feedback system working
3. ✅ Admin analytics operational
4. ✅ App walkthrough complete
5. ✅ All critical bugs fixed
6. ✅ Stripe subscription tested

---

**Current Status**: ~85% complete
**Estimated Time to Launch**: 2-3 weeks (based on workload)
