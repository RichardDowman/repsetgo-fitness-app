# Grocery List & Timeline Fixes - Batch 7

## Issues Found

### 1. ❌ UK Cost Summary Not Showing
**Root Cause:** Backend/Frontend field name mismatch
- Backend returns: `estimatedTotal: "£45.00"` (string with £ symbol)
- Frontend looks for: `estimatedCost` (number)

**Fix:** Update GroceryListScreen to handle both fields and display UK format

### 2. ❌ "1 serving" Text Unnecessary
**Current:** Shows servings chip at top of grocery list
**Fix:** Remove servings display (it's already implied in the quantities)

### 3. ❌ Timeline Design Not Prominent
**Problems:**
- "Your Journey" title is small (28px) and insignificant
- No easy access from Progress screen
- User has to navigate through Goals to find it

**Fix:**
- Add "Timeline" button to Progress screen (in place shown in pic)
- Make timeline header more prominent
- Improve visual hierarchy

### 4. 📄 PDF Export
**Status:** Still to be implemented
**Plan:** Add "Export PDF" button to GroceryListScreen

## Implementation

### Phase 1: Fix Grocery List Display
1. Update GroceryListScreen to handle `estimatedTotal` field
2. Parse UK currency format (£XX.XX)
3. Remove servings chip
4. Show cost summary prominently

### Phase 2: Add Timeline Button to Progress
1. Update ProgressScreen to add Timeline button
2. Position it in the top section (as shown in user's screenshot)
3. Navigate to AchievementHistory screen

### Phase 3: Enhance Timeline Design
1. Increase title size from 28px to 36px
2. Add icon to header
3. Improve spacing and visual hierarchy
4. Make empty state more engaging

### Phase 4: PDF Export (Future)
1. Install PDF library
2. Add export button
3. Generate formatted PDF with logo
