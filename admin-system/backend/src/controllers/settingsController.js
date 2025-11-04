import { validationResult } from 'express-validator'
import AdminSettings from '../models/AdminSettings.js'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Uploads directory
const UPLOADS_DIR = path.join(__dirname, '../../uploads')

// Ensure directories exist
async function ensureDirectories() {
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true })
    await fs.mkdir(path.join(UPLOADS_DIR, 'hero'), { recursive: true })
    await fs.mkdir(path.join(UPLOADS_DIR, 'logos'), { recursive: true })
    await fs.mkdir(path.join(UPLOADS_DIR, 'backgrounds'), { recursive: true })
  } catch (error) {
    console.error('Error creating directories:', error)
  }
}

// Get settings
export const getSettings = async (req, res) => {
  try {
    const settings = await AdminSettings.getCurrentSettings()

    res.json({
      success: true,
      data: { settings }
    })
  } catch (error) {
    console.error('Error getting settings:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load settings'
    })
  }
}

// Update settings
export const updateSettings = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array())
      console.log('Request body:', JSON.stringify(req.body, null, 2))
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    const settings = await AdminSettings.getCurrentSettings()
    Object.assign(settings, req.body)
    settings.updatedBy = req.admin._id
    settings.version += 1

    await settings.save()

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: { settings }
    })
  } catch (error) {
    console.error('Error updating settings:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update settings'
    })
  }
}

// Upload hero images
export const uploadHeroImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images uploaded'
      })
    }

    await ensureDirectories()
    const settings = await AdminSettings.getCurrentSettings()
    const baseUrl = `${req.protocol}://${req.get('host')}`

    const newSlides = []

    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i]
      const inputPath = file.path
      const outputPath = path.join(UPLOADS_DIR, 'hero', `optimized-${file.filename}`)

      // Optimize image with Sharp
      await sharp(inputPath)
        .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toFile(outputPath)

      // Remove original file
      await fs.unlink(inputPath)

      newSlides.push({
        url: `${baseUrl}/uploads/hero/optimized-${file.filename}`,
        alt: req.body[`alt_${i}`] || `Hero image ${i + 1}`,
        title: req.body[`title_${i}`] || '',
        subtitle: req.body[`subtitle_${i}`] || '',
        ctaText: req.body[`ctaText_${i}`] || '',
        ctaLink: req.body[`ctaLink_${i}`] || '',
        order: parseInt(req.body[`order_${i}`]) || i
      })
    }

    settings.heroSection.imageSlides = [
      ...(settings.heroSection.imageSlides || []),
      ...newSlides
    ]

    await settings.save()

    res.json({
      success: true,
      message: 'Hero images uploaded successfully',
      data: { slides: newSlides }
    })
  } catch (error) {
    console.error('Error uploading hero images:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to upload hero images'
    })
  }
}

// Upload hero video
export const uploadHeroVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No video uploaded'
      })
    }

    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      })
    }

    await ensureDirectories()
    const settings = await AdminSettings.getCurrentSettings()
    const baseUrl = `${req.protocol}://${req.get('host')}`

    // Generate thumbnail if video file
    let thumbnailUrl = null
    if (req.file.mimetype.startsWith('video/')) {
      // For now, we'll skip thumbnail generation and use a placeholder
      // In production, you might use ffmpeg or similar to generate thumbnails
      thumbnailUrl = `${baseUrl}/uploads/hero/thumbnail-${req.file.filename}.jpg`
    }

    const heroVideo = {
      type: 'upload',
      url: `${baseUrl}/uploads/hero/${req.file.filename}`,
      thumbnail: thumbnailUrl,
      title: req.body.title || '',
      subtitle: req.body.subtitle || '',
      ctaText: req.body.ctaText || '',
      ctaLink: req.body.ctaLink || ''
    }

    settings.heroSection.heroVideo = heroVideo
    await settings.save()

    res.json({
      success: true,
      message: 'Hero video uploaded successfully',
      data: { heroVideo }
    })
  } catch (error) {
    console.error('Error uploading hero video:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to upload hero video'
    })
  }
}

// Upload background image
export const uploadBackgroundImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image uploaded'
      })
    }

    await ensureDirectories()
    const settings = await AdminSettings.getCurrentSettings()
    const baseUrl = `${req.protocol}://${req.get('host')}`

    const inputPath = req.file.path
    const outputPath = path.join(UPLOADS_DIR, 'backgrounds', `optimized-${req.file.filename}`)

    // Optimize background image with Sharp
    await sharp(inputPath)
      .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toFile(outputPath)

    // Remove original file
    await fs.unlink(inputPath)

    settings.background.image.url = `${baseUrl}/uploads/backgrounds/optimized-${req.file.filename}`
    await settings.save()

    res.json({
      success: true,
      message: 'Background image uploaded successfully',
      data: { backgroundImage: settings.background.image.url }
    })
  } catch (error) {
    console.error('Error uploading background image:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to upload background image'
    })
  }
}

// Upload logo
export const uploadLogo = async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No logo files uploaded'
      })
    }

    await ensureDirectories()
    const settings = await AdminSettings.getCurrentSettings()
    const baseUrl = `${req.protocol}://${req.get('host')}`

    if (req.files.light) {
      const file = req.files.light[0]
      const inputPath = file.path
      const outputPath = path.join(UPLOADS_DIR, 'logos', `optimized-light-${file.filename}`)

      // Optimize logo with Sharp
      await sharp(inputPath)
        .resize(300, 100, { fit: 'inside', withoutEnlargement: true })
        .png({ quality: 90 })
        .toFile(outputPath)

      await fs.unlink(inputPath)
      settings.companyInfo.logo.light = `${baseUrl}/uploads/logos/optimized-light-${file.filename}`
    }

    if (req.files.dark) {
      const file = req.files.dark[0]
      const inputPath = file.path
      const outputPath = path.join(UPLOADS_DIR, 'logos', `optimized-dark-${file.filename}`)

      // Optimize logo with Sharp
      await sharp(inputPath)
        .resize(300, 100, { fit: 'inside', withoutEnlargement: true })
        .png({ quality: 90 })
        .toFile(outputPath)

      await fs.unlink(inputPath)
      settings.companyInfo.logo.dark = `${baseUrl}/uploads/logos/optimized-dark-${file.filename}`
    }

    if (req.files.favicon) {
      const file = req.files.favicon[0]
      const inputPath = file.path
      const outputPath = path.join(UPLOADS_DIR, 'logos', `optimized-favicon-${file.filename}`)

      // Optimize favicon with Sharp
      await sharp(inputPath)
        .resize(32, 32, { fit: 'inside', withoutEnlargement: true })
        .png({ quality: 90 })
        .toFile(outputPath)

      await fs.unlink(inputPath)
      settings.companyInfo.logo.favicon = `${baseUrl}/uploads/logos/optimized-favicon-${file.filename}`
    }

    await settings.save()

    res.json({
      success: true,
      message: 'Logo uploaded successfully',
      data: { logos: settings.companyInfo.logo }
    })
  } catch (error) {
    console.error('Error uploading logo:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to upload logo'
    })
  }
}

// Delete media
export const deleteMedia = async (req, res) => {
  try {
    const { type, url } = req.body

    if (!type || !url) {
      return res.status(400).json({
        success: false,
        message: 'Media type and URL are required'
      })
    }

    const settings = await AdminSettings.getCurrentSettings()

    // Remove from settings based on type
    switch (type) {
      case 'hero_image':
        settings.heroSection.imageSlides = settings.heroSection.imageSlides.filter(
          slide => slide.url !== url
        )
        break
      case 'hero_video':
        settings.heroSection.heroVideo = null
        break
      case 'background':
        settings.background.image.url = ''
        break
      case 'logo_light':
        settings.companyInfo.logo.light = ''
        break
      case 'logo_dark':
        settings.companyInfo.logo.dark = ''
        break
      case 'logo_favicon':
        settings.companyInfo.logo.favicon = ''
        break
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid media type'
        })
    }

    await settings.save()

    // Try to delete the actual file
    try {
      const filename = path.basename(url)
      const filePath = path.join(UPLOADS_DIR, type.includes('hero') ? 'hero' :
                                 type.includes('logo') ? 'logos' : 'backgrounds', filename)
      await fs.unlink(filePath)
    } catch (fileError) {
      console.warn('Could not delete file:', fileError.message)
    }

    res.json({
      success: true,
      message: 'Media deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting media:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete media'
    })
  }
}

// Get backup history
export const getBackupHistory = async (req, res) => {
  try {
    const backups = await AdminSettings.find({ isActive: false })
      .sort({ createdAt: -1 })
      .select('version backupDate updatedBy')
      .populate('updatedBy', 'firstName lastName')

    const formattedBackups = backups.map(backup => ({
      id: backup._id,
      version: backup.version,
      date: backup.createdAt,
      size: 'Estimated 2.5 MB', // In production, calculate actual size
      type: 'manual',
      createdBy: backup.updatedBy ? `${backup.updatedBy.firstName} ${backup.updatedBy.lastName}` : 'System'
    }))

    res.json({
      success: true,
      data: { backups: formattedBackups }
    })
  } catch (error) {
    console.error('Error getting backup history:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to load backup history'
    })
  }
}

// Restore backup
export const restoreBackup = async (req, res) => {
  try {
    const { backupId } = req.params

    const backup = await AdminSettings.findById(backupId)
    if (!backup) {
      return res.status(404).json({
        success: false,
        message: 'Backup not found'
      })
    }

    // Create a backup of current settings before restoring
    const currentSettings = await AdminSettings.getCurrentSettings()
    await currentSettings.createBackup()

    // Restore the backup
    const restoredData = backup.toObject()
    delete restoredData._id
    delete restoredData.createdAt
    delete restoredData.updatedAt
    restoredData.isActive = true
    restoredData.version = currentSettings.version + 1
    restoredData.updatedBy = req.admin._id

    await AdminSettings.findOneAndUpdate(
      { isActive: true },
      restoredData,
      { new: true, upsert: true }
    )

    res.json({
      success: true,
      message: `Backup version ${backup.version} restored successfully`
    })
  } catch (error) {
    console.error('Error restoring backup:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to restore backup'
    })
  }
}
