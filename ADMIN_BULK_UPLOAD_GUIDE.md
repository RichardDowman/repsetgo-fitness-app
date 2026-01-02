# Admin Panel Bulk Video Upload - Quick Guide

## ✅ What's New

You can now **bulk upload videos from URLs** directly in the admin panel videos page!

## 🚀 How to Use

### Step 1: Login to Admin Panel

1. Go to: `https://1738d1babb.na103.preview.abacusai.app/admin/login.html`
2. Login with:
   - **Email**: `r.dowman@eazi-apps.co.uk`
   - **Password**: `123456`

### Step 2: Navigate to Videos Page

1. Click on **"🎥 Videos"** in the sidebar
2. You'll see two buttons:
   - **"📊 Bulk Upload from URLs"** ← New!
   - **"+ Upload Video File"** ← Single file upload

### Step 3: Bulk Upload Videos

1. Click **"Bulk Upload from URLs"**
2. A modal will open with a text area
3. Enter your video URLs **one per line**

**Format Options:**

```
Simple (URL only):
https://youtube.com/watch?v=abc123
https://youtube.com/watch?v=xyz789
https://vimeo.com/123456

With optional titles:
https://youtube.com/watch?v=abc123, Barbell Bench Press Form
https://youtube.com/watch?v=xyz789, Squat Technique Tutorial
https://vimeo.com/123456, Deadlift Guide
```

**Supported Video Platforms:**
- YouTube
- Vimeo  
- Direct video links (MP4, etc.)

### Step 4: Preview & Upload

1. As you type, you'll see a **live preview** of what will be uploaded
2. Review the list:
   - Videos without titles will auto-generate a title (using video ID)
   - Videos with titles will use your custom title
3. Click **"Upload Videos"** button
4. Wait for the success message
5. Videos will appear in the library!

### Step 5: Link to Exercises (Optional)

1. After uploading, go to **"💪 Exercise Videos"** page
2. Click **"+ Link Video to Exercise"**
3. Select an exercise
4. Enter the YouTube video ID
5. Preview the video to verify
6. Save!

Or use the **"📊 Bulk Import"** feature on the Exercise Videos page to map multiple exercises at once using a CSV file.

## 📊 Bulk Import CSV Format (Exercise Videos Page)

If you want to map many exercises to videos at once:

1. Go to **"Exercise Videos"** page
2. Click **"📊 Bulk Import"**
3. Upload a CSV with format:

```csv
exercise_name,video_id
Barbell Bench Press,abc123xyz
Barbell Squat,def456uvw
Deadlift,ghi789rst
```

## 🎯 Quick Comparison

| Feature | Videos Page | Exercise Videos Page |
|---------|-------------|---------------------|
| Upload video files | ✅ Single file | ❌ |
| Bulk upload from URLs | ✅ Multiple URLs | ❌ |
| Link videos to exercises | ❌ | ✅ Single + Bulk CSV |
| View all videos | ✅ | ❌ |
| View exercises with videos | ❌ | ✅ |

## 💡 Workflow Recommendation

1. **Upload all your videos** on the Videos page using bulk URL upload
2. **Copy the video IDs** from the console (they'll be logged)
3. **Map exercises to videos** on the Exercise Videos page
   - Use single link for a few exercises
   - Use bulk CSV import for many exercises

## 🔍 What Happens Behind the Scenes

When you bulk upload:

1. Each URL is saved to the database
2. Title defaults to video ID if not provided
3. Description and thumbnail are optional
4. Videos are immediately available in the library
5. You can link them to exercises anytime

## 📱 Frontend Integration

Once videos are linked to exercises:

- Users see a **play icon (▶️)** next to exercises in their workouts
- The icon appears when an exercise has a form video
- Icon color matches your brand (#08428A)
- Non-intrusive, 18px size

## 🆘 Troubleshooting

**Problem**: Videos not appearing after upload
- **Solution**: Refresh the page (Ctrl+R or Cmd+R)

**Problem**: Bulk upload button disabled
- **Solution**: Make sure you entered at least one URL

**Problem**: Upload fails with error
- **Solution**: Check the browser console for details, verify URLs are valid

**Problem**: Can't see video library
- **Solution**: Make sure you're logged in as PT admin (not regular user)

## 🔗 Useful Links

- **Admin Login**: https://1738d1babb.na103.preview.abacusai.app/admin/login.html
- **Videos Page**: https://1738d1babb.na103.preview.abacusai.app/admin/videos.html
- **Exercise Videos**: https://1738d1babb.na103.preview.abacusai.app/admin/exercise-videos.html
- **API Docs**: https://1738d1babb.na103.preview.abacusai.app/api-docs

## 🎉 Summary

**Before**: Upload videos one by one 😫  
**Now**: Paste 100 URLs, click once, done! 🚀

Enjoy the bulk upload feature! 🎊
