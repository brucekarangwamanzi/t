import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { 
  Upload, 
  Image, 
  Video, 
  Trash2, 
  Download,
  Eye,
  Search,
  Filter
} from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { useAuth } from '../../contexts/AuthContext'
import { hasPermission } from '../../utils/auth'
import { formatFileSize, formatDate } from '../../utils/helpers'

const MediaItem = ({ item, onDelete, onView }) => {
  const isImage = item.type?.startsWith('image/')
  const isVideo = item.type?.startsWith('video/')

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <div className="aspect-square bg-gray-100 relative">
        {isImage && (
          <img
            src={item.url}
            alt={item.alt || 'Media item'}
            className="w-full h-full object-cover"
          />
        )}
        {isVideo && (
          <video
            src={item.url}
            className="w-full h-full object-cover"
            muted
          />
        )}
        {!isImage && !isVideo && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="h-12 w-12 bg-gray-300 rounded-lg mx-auto mb-2 flex items-center justify-center">
                <span className="text-gray-600 font-medium">
                  {item.name?.split('.').pop()?.toUpperCase() || 'FILE'}
                </span>
              </div>
              <p className="text-xs text-gray-500 truncate">{item.name}</p>
            </div>
          </div>
        )}
        
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <div className="flex space-x-2">
            <button
              onClick={() => onView(item)}
              className="p-2 bg-white rounded-full text-gray-700 hover:text-primary-600"
            >
              <Eye className="h-4 w-4" />
            </button>
            <a
              href={item.url}
              download
              className="p-2 bg-white rounded-full text-gray-700 hover:text-green-600"
            >
              <Download className="h-4 w-4" />
            </a>
            <button
              onClick={() => onDelete(item)}
              className="p-2 bg-white rounded-full text-gray-700 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      
      <div className="p-3">
        <h4 className="font-medium text-gray-900 text-sm truncate">
          {item.name || 'Untitled'}
        </h4>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500">
            {formatFileSize(item.size || 0)}
          </span>
          <span className="text-xs text-gray-500">
            {formatDate(item.uploadedAt)}
          </span>
        </div>
      </div>
    </div>
  )
}

const MediaViewer = ({ item, onClose }) => {
  if (!item) return null

  const isImage = item.type?.startsWith('image/')
  const isVideo = item.type?.startsWith('video/')

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-auto">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4">
          {isImage && (
            <img
              src={item.url}
              alt={item.alt || 'Media item'}
              className="max-w-full max-h-96 mx-auto"
            />
          )}
          {isVideo && (
            <video
              src={item.url}
              controls
              className="max-w-full max-h-96 mx-auto"
            />
          )}
          
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-700">File Size:</span>
              <span className="ml-2 text-gray-600">{formatFileSize(item.size || 0)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Type:</span>
              <span className="ml-2 text-gray-600">{item.type || 'Unknown'}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Uploaded:</span>
              <span className="ml-2 text-gray-600">{formatDate(item.uploadedAt)}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">URL:</span>
              <a 
                href={item.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="ml-2 text-primary-600 hover:text-primary-700 truncate block"
              >
                {item.url}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MediaTab() {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [viewingItem, setViewingItem] = useState(null)
  
  const { uploadProgress, deleteMedia } = useSettings()
  const { user } = useAuth()
  const canEdit = hasPermission(user, 'manage_media')

  // Mock media data - in real app, this would come from API
  const mediaItems = [
    {
      id: 1,
      name: 'hero-image-1.jpg',
      url: '/uploads/images/hero-image-1.jpg',
      type: 'image/jpeg',
      size: 2048576,
      uploadedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      alt: 'Hero image 1'
    },
    {
      id: 2,
      name: 'company-logo.png',
      url: '/uploads/images/company-logo.png',
      type: 'image/png',
      size: 512000,
      uploadedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      alt: 'Company logo'
    },
    {
      id: 3,
      name: 'hero-video.mp4',
      url: '/uploads/videos/hero-video.mp4',
      type: 'video/mp4',
      size: 15728640,
      uploadedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      alt: 'Hero video'
    }
  ]

  const onDrop = useCallback((acceptedFiles) => {
    if (!canEdit) return
    
    // Handle file upload
    console.log('Files to upload:', acceptedFiles)
    // In real app, this would call an upload API
  }, [canEdit])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'],
      'video/*': ['.mp4', '.webm', '.ogg']
    },
    disabled: !canEdit
  })

  const filteredItems = mediaItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterType === 'all' || 
      (filterType === 'images' && item.type?.startsWith('image/')) ||
      (filterType === 'videos' && item.type?.startsWith('video/'))
    
    return matchesSearch && matchesFilter
  })

  const handleDelete = (item) => {
    if (!canEdit) return
    
    if (confirm(`Are you sure you want to delete "${item.name}"?`)) {
      deleteMedia({
        type: item.type?.startsWith('image/') ? 'image' : 'video',
        url: item.url,
        id: item.id
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Upload Media</h3>
          <p className="card-description">
            Upload images and videos for your website
          </p>
        </div>
        <div className="card-content">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-gray-300 hover:border-gray-400'
            } ${!canEdit ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              {isDragActive ? 'Drop files here' : 'Upload Media Files'}
            </p>
            <p className="text-sm text-gray-600">
              Drag & drop files here, or click to select
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Supports: Images (JPEG, PNG, WebP, GIF) and Videos (MP4, WebM, OGG)
            </p>
          </div>

          {/* Upload Progress */}
          {Object.keys(uploadProgress).length > 0 && (
            <div className="mt-4 space-y-2">
              {Object.entries(uploadProgress).map(([key, progress]) => (
                <div key={key} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-900">
                      Uploading {key}...
                    </span>
                    <span className="text-sm text-blue-700">{progress}%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Media Library</h3>
          <p className="card-description">
            Manage your uploaded media files
          </p>
        </div>
        <div className="card-content">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search media files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="input w-auto"
              >
                <option value="all">All Files</option>
                <option value="images">Images Only</option>
                <option value="videos">Videos Only</option>
              </select>
            </div>
          </div>

          {/* Media Grid */}
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {filteredItems.map((item) => (
                <MediaItem
                  key={item.id}
                  item={item}
                  onDelete={handleDelete}
                  onView={setViewingItem}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Image className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchTerm || filterType !== 'all' 
                  ? 'No media files match your search criteria'
                  : 'No media files uploaded yet'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Media Viewer Modal */}
      {viewingItem && (
        <MediaViewer
          item={viewingItem}
          onClose={() => setViewingItem(null)}
        />
      )}

      {!canEdit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            You don't have permission to manage media files. Contact your administrator for access.
          </p>
        </div>
      )}
    </div>
  )
}