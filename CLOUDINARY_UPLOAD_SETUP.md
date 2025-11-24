# Cloudinary Upload Setup - Complete Guide

## ✅ Changes Applied

### 1. **Cloudinary Image Upload for Team Members** ✅

**Backend:**
- Created separate Cloudinary storage for team photos (`engineers-esports/team-photos`)
- Added new upload route: `POST /upload/team` (protected, requires authentication)
- Team photos are stored in a separate folder from tournament posters

**Frontend:**
- Updated `AdminTeamManagement.tsx` to support file upload
- Added "Upload Photo" button that uploads to Cloudinary
- Photo URL is automatically filled after upload
- Preview of uploaded image shown
- Still supports manual URL entry as fallback

**How it works:**
1. Click "Upload Photo" button
2. Select image file
3. Image uploads to Cloudinary
4. Cloudinary URL is automatically saved to form
5. When you save the team member, the Cloudinary URL is stored in database

### 2. **Cloudinary Image Upload for Events/Tournaments** ✅

**Backend:**
- Uses existing Cloudinary storage for posters (`engineers-esports/posters`)
- Route: `POST /upload` (protected, requires authentication)
- Improved error handling

**Frontend:**
- Updated `AdminEventManagement.tsx` upload functionality
- Better error messages
- Preview of uploaded poster
- Supports both upload and manual URL entry

**How it works:**
1. Click "Upload Poster" button
2. Select image file
3. Image uploads to Cloudinary
4. Cloudinary URL is automatically saved to form
5. When you create/update tournament, the Cloudinary URL is stored in database

### 3. **Footer Instagram Link Updated** ✅

- Instagram icon now links to: `https://www.instagram.com/eresports1/`
- Updated in `Footer.tsx`

### 4. **About Page - Removed Numbers** ✅

- Removed the statistics numbers (50+, 10K+, ₹50L+, 2M+)
- Replaced with descriptive text about commitment to esports
- Updated in `About.tsx`

---

## 📁 Cloudinary Folder Structure

Your Cloudinary account will have:
```
engineers-esports/
├── posters/          (Tournament posters)
└── team-photos/      (Team member photos)
```

---

## 🔧 Backend API Endpoints

### Upload Tournament Poster
```
POST /upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
Body: FormData with 'photo' field
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://res.cloudinary.com/.../image/upload/...",
    "filename": "poster.jpg",
    "size": 123456,
    "cloudinaryPublicId": "..."
  },
  "message": "File uploaded successfully"
}
```

### Upload Team Member Photo
```
POST /upload/team
Authorization: Bearer <token>
Content-Type: multipart/form-data
Body: FormData with 'photo' field
```

**Response:** Same format as above

---

## 🧪 How to Test

### Test Team Member Photo Upload

1. **Login to admin panel:** `/admin/login`
2. **Go to Team Management:** `/admin/team`
3. **Click "Add Team Member"**
4. **Fill in name, role, email**
5. **Click "Upload Photo" button**
6. **Select an image file**
7. **Wait for upload to complete**
8. **You should see:**
   - Success toast message
   - Preview of uploaded image
   - Photo URL field filled with Cloudinary URL
9. **Click "Add Member"**
10. **Check NeonDB:** The `photo_url` field should contain the Cloudinary URL

### Test Tournament Poster Upload

1. **Go to Event Management:** `/admin/events`
2. **Click "Create Tournament"**
3. **Fill in tournament details**
4. **Click "Upload Poster" button**
5. **Select an image file**
6. **Wait for upload to complete**
7. **You should see:**
   - Success toast message
   - Preview of uploaded poster
   - Poster URL field filled with Cloudinary URL
8. **Click "Create Tournament"**
9. **Check NeonDB:** The `poster_url` field should contain the Cloudinary URL

---

## ⚙️ Environment Variables Required

Make sure your `backend/.env` has:

```env
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

---

## 📝 Database Storage

### Team Members Table
- Field: `photo_url` (Text, nullable)
- Stores: Full Cloudinary URL (e.g., `https://res.cloudinary.com/...`)

### Tournaments Table
- Field: `poster_url` (Text, nullable)
- Stores: Full Cloudinary URL (e.g., `https://res.cloudinary.com/...`)

---

## 🎨 Frontend Features

### Team Member Upload
- ✅ File upload button
- ✅ Image preview after upload
- ✅ Manual URL entry (fallback)
- ✅ Error handling with toast notifications
- ✅ Loading states

### Tournament Poster Upload
- ✅ File upload button
- ✅ Image preview after upload
- ✅ Manual URL entry (fallback)
- ✅ Error handling with toast notifications
- ✅ Loading states

---

## ⚠️ Important Notes

1. **Authentication Required:** Both upload endpoints require admin authentication
2. **File Size Limit:** 10MB per image
3. **Supported Formats:** JPEG, JPG, PNG, GIF, WEBP
4. **Cloudinary URLs:** Stored as full URLs in database (not relative paths)
5. **Image Organization:** Team photos and posters are stored in separate Cloudinary folders

---

## 🐛 Troubleshooting

### Upload Fails

1. **Check Cloudinary credentials** in `backend/.env`
2. **Verify authentication token** is present (check localStorage)
3. **Check file size** (must be under 10MB)
4. **Check file format** (must be image: jpeg, jpg, png, gif, webp)
5. **Check browser console** for error messages

### Image Not Showing After Upload

1. **Verify Cloudinary URL** is correct in database
2. **Check if URL is accessible** (try opening in browser)
3. **Verify CORS settings** in Cloudinary dashboard
4. **Check network tab** for failed requests

### Authentication Errors

1. **Make sure you're logged in** as admin
2. **Check token** in localStorage (`adminToken`)
3. **Try logging out and back in**

---

## ✅ All Changes Complete!

- ✅ Cloudinary upload for team member photos
- ✅ Cloudinary upload for tournament posters
- ✅ Images stored in database with Cloudinary URLs
- ✅ Footer Instagram link updated
- ✅ About page numbers removed

Your Cloudinary integration is now fully functional! 🎉

