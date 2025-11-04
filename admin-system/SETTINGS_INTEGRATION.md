# Settings Integration Guide

## Overview
The admin system now has a fully integrated settings management system that allows administrators to configure various aspects of the website through a user-friendly interface.

## Backend Components

### Controllers
- `src/controllers/settingsController.js` - Handles all settings-related API endpoints
- Manages CRUD operations for settings
- Handles file uploads for media content
- Provides backup and restore functionality

### Middleware
- `src/middleware/upload.js` - Handles file uploads with proper validation
- Supports images (JPEG, PNG, WebP, GIF) and videos (MP4, WebM, OGG)
- Automatic directory creation and file organization

### Routes
- `GET /api/v1/settings` - Retrieve current settings
- `PUT /api/v1/settings` - Update settings
- `POST /api/v1/settings/upload/hero-images` - Upload hero images
- `POST /api/v1/settings/upload/hero-video` - Upload hero video
- `POST /api/v1/settings/upload/background` - Upload background image
- `POST /api/v1/settings/upload/logo` - Upload logo files
- `DELETE /api/v1/settings/media` - Delete media files
- `GET /api/v1/settings/backups` - Get backup history
- `POST /api/v1/settings/restore/:backupId` - Restore from backup

### Data Storage
- Settings are stored in `src/data/settings.json`
- Media files are organized in `uploads/` directory:
  - `uploads/hero/` - Hero section images and videos
  - `uploads/logos/` - Company logos and favicon
  - `uploads/backgrounds/` - Background images

## Frontend Components

### Settings Page
- `src/pages/Settings.jsx` - Main settings page with tab navigation
- Integrates all settings components
- Handles save/unsaved changes notifications

### Settings Tabs
- `CompanyInfoTab.jsx` - Company information and contact details
- `HeroSectionTab.jsx` - Hero section configuration (images/video)
- `ThemeTab.jsx` - Color scheme and theme settings
- `SEOTab.jsx` - SEO metadata and social media settings
- `MediaTab.jsx` - Media library management
- `BackupTab.jsx` - Backup creation and restoration

### Context
- `src/contexts/SettingsContext.jsx` - Global settings state management
- Handles API calls and caching
- Manages upload progress and error states

## Features

### Company Information
- Basic company details (name, tagline, description)
- Contact information (email, phone, address, website)
- Social media links (Facebook, Twitter, Instagram, LinkedIn)

### Hero Section
- Choose between image slideshow or single video
- Upload and manage multiple hero images
- Configure titles, subtitles, and call-to-action buttons
- Video upload with metadata

### Theme Customization
- Primary, secondary, and accent color selection
- Background and text color configuration
- Light/dark mode toggle
- Live preview of color changes

### SEO Management
- Page title and meta description
- Keywords and canonical URL
- Open Graph tags for social media
- Twitter Card configuration
- Search result preview

### Media Library
- Upload and organize media files
- Search and filter functionality
- File preview and download
- Bulk operations support

### Backup System
- Automatic backup creation before major changes
- Manual backup creation
- Backup history with restore functionality
- Settings-only backups (media files excluded)

## Permissions

The settings system respects user permissions:
- `manage_settings` - Required for general settings management
- `manage_media` - Required for media upload and management

## File Upload Limits

- Images: 10MB per file, up to 10 files
- Videos: 50MB per file
- Logos: 5MB per file, up to 3 files (light, dark, favicon)

## Security Features

- File type validation
- File size limits
- Rate limiting on API endpoints
- Permission-based access control
- Input validation and sanitization

## Usage

1. Navigate to the Settings page in the admin dashboard
2. Use the tab navigation to access different setting categories
3. Make changes using the form controls
4. Save changes using the "Save Changes" button
5. Monitor upload progress for media files
6. Create backups before major changes
7. Restore from backups if needed

## Development Notes

- All components are responsive and mobile-friendly
- Form validation is handled client-side and server-side
- File uploads show progress indicators
- Error handling with user-friendly messages
- Optimistic updates for better user experience

## Troubleshooting

### Common Issues

1. **Upload failures**: Check file size and type restrictions
2. **Permission errors**: Verify user has required permissions
3. **Save failures**: Check network connection and server status
4. **Missing images**: Verify upload directory permissions

### File Permissions
Ensure the uploads directory is writable:
```bash
chmod -R 755 admin-system/backend/uploads/
```

### Environment Variables
Required environment variables:
- `JWT_SECRET` - For authentication
- `MONGODB_URI` - Database connection (if using MongoDB)
- `NODE_ENV` - Environment setting

## API Testing

Test the settings API endpoints:

```bash
# Get current settings
curl -H "Authorization: Bearer <token>" http://localhost:5000/api/v1/settings

# Update settings
curl -X PUT -H "Content-Type: application/json" -H "Authorization: Bearer <token>" \
  -d '{"companyInfo":{"name":"New Company Name"}}' \
  http://localhost:5000/api/v1/settings
```

## Future Enhancements

- Cloud storage integration (AWS S3, Cloudinary)
- Advanced image processing and optimization
- Scheduled automatic backups
- Settings versioning and change tracking
- Multi-language support
- Advanced SEO analytics integration