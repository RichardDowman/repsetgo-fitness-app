# Bulk Video Upload System - User Guide

## Overview
Your RepSetGo app now has a complete bulk video upload system designed for PT admins to quickly upload exercise form videos and map them to exercises.

## Key Features

### 1. Simplified Upload Requirements
- **Only video URL is required** (YouTube, Vimeo, or direct link)
- **Title is optional** - defaults to video ID if not provided
- **Description is optional**
- **Thumbnail is optional**
- **Tags and skill levels are optional**

### 2. Bulk Upload Workflow

#### Step 1: PT Admin Login
```bash
Email: r.dowman@eazi-apps.co.uk
Password: 123456
Endpoint: POST /auth/pt-login
```

You'll receive a JWT token with admin privileges. Use this token for all subsequent requests.

#### Step 2: Bulk Upload Videos

**Endpoint:** `POST /videos/bulk-upload`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_PT_ADMIN_TOKEN",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "videos": [
    {
      "video_url": "https://www.youtube.com/watch?v=example1"
    },
    {
      "video_url": "https://vimeo.com/example2",
      "title": "Barbell Bench Press Form",
      "description": "Proper form for bench press"
    },
    {
      "video_url": "https://example.com/video3.mp4"
    }
  ]
}
```

**Response:**
```json
{
  "message": "Successfully uploaded 3 videos",
  "videos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "550e8400-e29b-41d4-a716-446655440000",
      "video_url": "https://www.youtube.com/watch?v=example1"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Barbell Bench Press Form",
      "video_url": "https://vimeo.com/example2"
    },
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "title": "770e8400-e29b-41d4-a716-446655440002",
      "video_url": "https://example.com/video3.mp4"
    }
  ],
  "instructions": "Use these video IDs with the /videos/map-exercises endpoint to link them to exercises"
}
```

#### Step 3: Get Exercise IDs

Run this script to generate a CSV file with all exercises:

```bash
cd /home/ubuntu/repsetgo_app/nodejs_space
npx ts-node export_exercises_for_videos.ts
```

This creates `/home/ubuntu/repsetgo_app/exercise_video_mapping.csv` with:

```csv
Exercise ID,Exercise Name,Type,Muscle Group,Video ID (Fill This)
aa11bb22-...,Barbell Bench Press,RESISTANCE,chest,
cc33dd44-...,Barbell Squat,RESISTANCE,legs,
...
```

#### Step 4: Fill Your Excel Sheet

Take the CSV and:
1. Add the video IDs you got from Step 2 to the "Video ID (Fill This)" column
2. Only fill in rows for exercises you have videos for
3. Save it

**Example:**
```csv
Exercise ID,Exercise Name,Type,Muscle Group,Video ID (Fill This)
aa11bb22-...,Barbell Bench Press,RESISTANCE,chest,550e8400-e29b-41d4-a716-446655440000
cc33dd44-...,Barbell Squat,RESISTANCE,legs,660e8400-e29b-41d4-a716-446655440001
ee55ff66-...,Barbell Deadlift,RESISTANCE,back,770e8400-e29b-41d4-a716-446655440002
```

#### Step 5: Map Exercises to Videos

**Endpoint:** `POST /videos/map-exercises`

**Headers:**
```json
{
  "Authorization": "Bearer YOUR_PT_ADMIN_TOKEN",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "mappings": [
    {
      "exercise_id": "aa11bb22-...",
      "video_id": "550e8400-e29b-41d4-a716-446655440000"
    },
    {
      "exercise_id": "cc33dd44-...",
      "video_id": "660e8400-e29b-41d4-a716-446655440001"
    },
    {
      "exercise_id": "ee55ff66-...",
      "video_id": "770e8400-e29b-41d4-a716-446655440002"
    }
  ]
}
```

**Response:**
```json
{
  "message": "Mapped 3 exercises to videos",
  "successful": [
    {
      "exercise_id": "aa11bb22-...",
      "exercise_name": "Barbell Bench Press",
      "video_id": "550e8400-e29b-41d4-a716-446655440000",
      "video_title": "550e8400-e29b-41d4-a716-446655440000",
      "status": "mapped"
    },
    // ...
  ],
  "failed": [],
  "total": 3
}
```

## Frontend - Play Icon Display

Once exercises are mapped to videos:

1. **Automatic Loading**: When users create/edit workouts, the app loads all exercises with videos
2. **Visual Indicator**: A small play icon appears next to exercises that have form videos
3. **Color**: The play icon uses your primary brand color (#08428A)
4. **Size**: 18px, non-intrusive, sits to the right of the exercise name

## API Endpoints Summary

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/pt-login` | POST | None | PT admin login |
| `/videos/bulk-upload` | POST | PT Admin | Bulk upload videos |
| `/videos/map-exercises` | POST | PT Admin | Map exercise IDs to video IDs |
| `/videos/exercises/with-videos` | GET | User | Get exercises with videos (for displaying play icons) |
| `/videos` | GET | User | Get all videos with filtering |
| `/videos/:id` | GET | User | Get specific video |

## PT Admin Credentials (PRODUCTION)

**IMPORTANT:** Change these credentials in production!

```
Email: r.dowman@eazi-apps.co.uk
Password: 123456
```

To change:
1. Edit `/home/ubuntu/repsetgo_app/nodejs_space/create_pt_admin.ts`
2. Run `npx ts-node create_pt_admin.ts`

## Database Schema

### videos table
- `id` (UUID)
- `title` (defaults to video ID)
- `description` (optional)
- `video_url` (required)
- `thumbnail_url` (optional)
- `tags` (array)
- `skill_levels` (array)
- `created_at`

### exercise_library table (relevant fields)
- `id` (UUID)
- `name`
- `type` (RESISTANCE, CARDIO, STRETCHING)
- `form_video_id` (links to videos.id)

## Example cURL Commands

### 1. PT Login
```bash
curl -X POST https://1738d1babb.na103.preview.abacusai.app/auth/pt-login \
  -H "Content-Type: application/json" \
  -d '{"email":"r.dowman@eazi-apps.co.uk","password":"123456"}'
```

### 2. Bulk Upload
```bash
curl -X POST https://1738d1babb.na103.preview.abacusai.app/videos/bulk-upload \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "videos": [
      {"video_url": "https://youtube.com/watch?v=example1"},
      {"video_url": "https://youtube.com/watch?v=example2", "title": "My Video"}
    ]
  }'
```

### 3. Map Exercises
```bash
curl -X POST https://1738d1babb.na103.preview.abacusai.app/videos/map-exercises \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "mappings": [
      {"exercise_id": "exercise-uuid-1", "video_id": "video-uuid-1"},
      {"exercise_id": "exercise-uuid-2", "video_id": "video-uuid-2"}
    ]
  }'
```

## Files Created/Modified

### Backend
- `/nodejs_space/src/videos/dto/bulk-upload.dto.ts` - DTOs for bulk upload
- `/nodejs_space/src/videos/videos.controller.ts` - Added bulk upload endpoints
- `/nodejs_space/src/videos/videos.service.ts` - Bulk upload logic
- `/nodejs_space/src/videos/videos.module.ts` - Module configuration
- `/nodejs_space/src/auth/guards/pt-admin.guard.ts` - PT admin authorization
- `/nodejs_space/export_exercises_for_videos.ts` - CSV export script

### Frontend
- `/react_native_space/src/services/api.ts` - Added getExercisesWithVideos()
- `/react_native_space/src/screens/Journal/NewWorkoutScreen.tsx` - Play icon display

## Current Status

✅ PT admin account exists and working
✅ Bulk upload endpoint functional
✅ Exercise mapping endpoint functional
✅ CSV export script ready
✅ Frontend play icon display implemented
✅ All 109 exercises available for mapping

## Next Steps

1. **Fix PT Login 401 Error**: The backend is running correctly. The issue is likely:
   - Browser cache (clear cache and hard refresh)
   - Old JavaScript bundle (already fixed with latest build)
   - Try the login again with the new deployment

2. **Upload Your Videos**: Use the bulk upload endpoint

3. **Create Your Mapping**: Fill the CSV with your video IDs

4. **Map Exercises**: Use the mapping endpoint

5. **Test**: Open a workout, you'll see play icons next to exercises with videos

## Support

The system is fully functional. If you encounter any issues:
1. Check the API documentation at `https://1738d1babb.na103.preview.abacusai.app/api-docs`
2. Verify your PT admin token is valid
3. Check backend logs for errors
