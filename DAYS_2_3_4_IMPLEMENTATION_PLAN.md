# Days 2-4 Implementation Plan

## Day 2: Video Integration ✅
### Backend Updates
1. Add video upload endpoint (admin only)
2. Update exercise_library with video URLs
3. Add thumbnail generation

### Frontend Updates
1. Create VideoPlayer component
2. Update ExercisePicker to show video previews
3. Add video modal for full-screen viewing
4. Integrate with Videos screen

---

## Day 3: Enhanced Exercise Details ✅
### Backend Updates
1. Add fields to exercise_library:
   - instructions (text)
   - form_cues (json array)
   - common_mistakes (json array)
   - difficulty_level (beginner/intermediate/advanced)

### Frontend Updates
1. Create ExerciseDetailModal component
2. Show instructions with step-by-step
3. Display form cues with checkmarks
4. Show common mistakes with warnings
5. Add "Learn More" button to ExercisePicker

---

## Day 4: Advanced Features ✅
### Backend Updates
1. Add favorite_exercises table (user_id, exercise_id)
2. Add custom exercises support
3. Add exercise history tracking endpoint

### Frontend Updates
1. Search and filter in ExercisePicker
2. Favorite exercises toggle (heart icon)
3. Create custom exercise form
4. Exercise history view
5. Recent exercises section

---

## Implementation Order
1. Backend schema updates (migrations)
2. Backend API endpoints
3. Frontend components
4. Integration and testing
