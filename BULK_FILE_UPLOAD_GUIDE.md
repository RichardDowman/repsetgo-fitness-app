# 📁 Bulk File Upload - Complete Guide

## ✨ What's New

You can now **upload multiple video files from your hard drive** at once! Perfect for when you have all your videos downloaded locally.

## 🚀 Quick Start

### Step 1: Login to Admin Panel

1. Go to: `https://1738d1babb.na103.preview.abacusai.app/admin/login.html`
2. Login with:
   - **Email**: `r.dowman@eazi-apps.co.uk`
   - **Password**: `123456`

### Step 2: Navigate to Videos Page

Click **"🎥 Videos"** in the sidebar. You'll see three upload options:

1. **📁 Bulk Upload Files** ← **NEW! Use this one!**
2. 🔗 Bulk Upload from URLs
3. + Upload Single Video

### Step 3: Select Your Videos

1. Click **"📁 Bulk Upload Files"**
2. Click **"Browse Videos"** button
3. Navigate to your video folder
4. **Select multiple videos** (Ctrl+Click or Shift+Click)
5. Click "Open"

### Step 4: Add Thumbnails (Optional but Recommended)

1. Click **"Browse Thumbnails"** button
2. Select thumbnail images for your videos
3. **Pro Tip**: Name thumbnails the same as videos for auto-matching!
   - ✅ `bench_press.mp4` + `bench_press.jpg` → Auto-matched!
   - ✅ `squat.mp4` + `squat.png` → Auto-matched!
   - ⚠️ Different names → You'll need to manually match

### Step 5: Review & Edit Titles

You'll see a table showing:
- **Video File**: The filename
- **Thumbnail**: ✓ Matched or ⚠ No thumbnail
- **Title**: Editable title (auto-generated from filename)

**Edit titles directly in the table** if needed!

### Step 6: Upload!

1. Click **"Upload All Videos"** button
2. Watch the progress in real-time:
   - 📤 Uploading... (current file)
   - ✓ Success (completed)
   - ✗ Failed (errors)
3. Wait for completion message
4. Videos appear in your library automatically!

## 🎯 Smart Features

### Auto-Matching Thumbnails

The system automatically matches thumbnails to videos by filename:

```
Videos:                  Thumbnails:              Result:
bench_press.mp4     +    bench_press.jpg     →   ✓ Matched
squat.MOV           +    squat.png           →   ✓ Matched  
deadlift.mp4        +    dl_thumb.jpg        →   ⚠ No match
```

**Matching Rules**:
- Ignores file extensions
- Case-insensitive
- Must match exactly (minus extension)

### Auto-Generated Titles

Titles are automatically created from filenames:

```
Filename:                    Auto-Generated Title:
bench_press.mp4         →    Bench Press
squat-form-tutorial.mp4 →    Squat Form Tutorial
BARBELL_ROWS.mp4        →    Barbell Rows
```

**Title Generation Rules**:
- Removes file extension
- Replaces `-` and `_` with spaces
- Capitalizes each word
- You can edit before uploading!

### Real-Time Progress

Watch each video upload with live feedback:

```
📤 Uploading 1/10: bench_press.mp4...
✓ Success: bench_press.mp4

📤 Uploading 2/10: squat.mp4...
✓ Success: squat.mp4

📤 Uploading 3/10: deadlift.mp4...
✗ Failed: deadlift.mp4 - File too large

...

📊 Upload Complete: 9 succeeded, 1 failed
```

## 📋 File Organization Tips

### Recommended Folder Structure

```
my-exercise-videos/
├── videos/
│   ├── bench_press.mp4
│   ├── squat.mp4
│   ├── deadlift.mp4
│   └── ...
└── thumbnails/
    ├── bench_press.jpg
    ├── squat.jpg
    ├── deadlift.jpg
    └── ...
```

### Naming Conventions

**Good naming:**
- ✅ `barbell_bench_press.mp4`
- ✅ `squat-form-guide.mp4`
- ✅ `DeadliftTutorial.mp4`

**Avoid:**
- ❌ `vid1.mp4` (not descriptive)
- ❌ `copy of bench press (1).mp4` (messy)
- ❌ `DSC_12345.mp4` (camera default names)

### Thumbnail Naming

**Match video names exactly:**

✅ **Perfect:**
```
videos/bench_press.mp4
thumbnails/bench_press.jpg
```

⚠️ **Will NOT match:**
```
videos/bench_press.mp4
thumbnails/bench_press_thumbnail.jpg  ← Extra text
```

## 🔧 Troubleshooting

### Videos not uploading?

**Check:**
1. File format supported (MP4, MOV, AVI, etc.)
2. File size not too large (depends on server limits)
3. Internet connection stable
4. You're logged in as admin

### Thumbnails not matching?

**Solutions:**
1. Rename thumbnails to match video names exactly
2. Remove extra text from thumbnail names
3. Use same case (though matching is case-insensitive)
4. Don't worry - you can add thumbnails later!

### Upload fails midway?

**What happens:**
- Successfully uploaded videos remain in library
- Failed videos are skipped
- You can retry failed videos separately

**Check the progress log** to see which videos failed and why.

### Titles not generating correctly?

**No problem!**
- Edit titles directly in the table before uploading
- Or edit them later in the video library

## 💡 Pro Tips

### Tip 1: Organize Before Upload

Rename all your files before uploading:
```bash
# Example: batch rename in your folder
barbell_bench_press.mp4
dumbbell_bench_press.mp4
incline_bench_press.mp4
```

### Tip 2: Create Thumbnails in Bulk

Use video editing software to export frames:
- VLC: Video > Take Snapshot
- FFmpeg: `ffmpeg -i video.mp4 -ss 00:00:03 -frames:v 1 thumbnail.jpg`

### Tip 3: Upload in Batches

If you have 100+ videos:
1. Upload 20-30 at a time
2. Verify they uploaded correctly
3. Continue with next batch

### Tip 4: No Thumbnails? No Problem!

The system creates placeholder thumbnails automatically if you don't provide them. You can:
- Upload without thumbnails
- Add thumbnails later using single video edit

## 🆚 Comparison: Which Upload Method?

| Feature | Bulk Files (NEW) | Bulk URLs | Single Video |
|---------|------------------|-----------|-------------|
| **Speed** | ⚡⚡⚡ Fast | ⚡⚡⚡ Fast | ⚡ Slow |
| **Source** | Local hard drive | YouTube/Vimeo | Local file |
| **Thumbnails** | ✅ Auto-match | ❌ Manual | ✅ Required |
| **Title Edit** | ✅ Before upload | ✅ Before upload | ✅ In form |
| **Best For** | Downloaded videos | Online videos | Single upload |
| **Progress** | ✅ Real-time | ✅ Real-time | ❌ None |
| **Matching** | ✅ Smart filename | ❌ Manual | N/A |

## 📊 Use Cases

### Use Case 1: Local Video Library
**You have:** 50 videos on your computer  
**Use:** 📁 Bulk Upload Files

### Use Case 2: YouTube Playlist
**You have:** URLs from YouTube  
**Use:** 🔗 Bulk Upload from URLs

### Use Case 3: Single New Video
**You have:** One new video to add  
**Use:** + Upload Single Video

### Use Case 4: Mixed Sources
**You have:** Some local, some from YouTube  
**Use:** Both bulk upload methods!

## 🎓 Advanced Workflow

### Professional Video Management

1. **Download all videos** to organized folder structure
2. **Create thumbnails** for each video (3-second mark works well)
3. **Rename files** using consistent naming convention
4. **Batch upload** using bulk file upload
5. **Link to exercises** using Exercise Videos page
6. **Bulk import mapping** using CSV for many exercises

### Example Complete Workflow

```bash
# 1. Download videos to folder
cd ~/exercise-videos

# 2. Create thumbnails (using ffmpeg)
for f in *.mp4; do
  ffmpeg -i "$f" -ss 00:00:03 -frames:v 1 "${f%.mp4}.jpg"
done

# 3. Open admin panel and bulk upload
# - Browse videos folder
# - Browse thumbnails folder  
# - Review auto-matched pairs
# - Edit titles if needed
# - Upload all!

# 4. Link to exercises
# - Go to Exercise Videos page
# - Use Bulk Import CSV
```

## ✅ Summary

**Before**: Upload videos one by one 😴  
**Now**: Select all, click once, done! 🚀

**Features you'll love:**
- ✅ Multi-file selection
- ✅ Auto-matching thumbnails
- ✅ Auto-generated titles
- ✅ Editable before upload
- ✅ Real-time progress
- ✅ Error handling
- ✅ Success/failure counts

**Try it now!** Login to the admin panel and upload your entire video library in minutes instead of hours! 🎉
