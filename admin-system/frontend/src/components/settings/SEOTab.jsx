import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { Globe, Search, Eye, AlertCircle } from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { useAuth } from '../../contexts/AuthContext'
import { hasPermission } from '../../utils/auth'

export default function SEOTab() {
  const { settings, updateSettings } = useSettings()
  const { user } = useAuth()
  const canEdit = hasPermission(user, 'manage_settings')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      keywords: '',
      ogTitle: '',
      ogDescription: '',
      ogImage: '',
      twitterCard: 'summary_large_image',
      twitterTitle: '',
      twitterDescription: '',
      twitterImage: '',
      canonicalUrl: '',
      robots: 'index,follow'
    }
  })

  const watchedValues = watch()
  const titleLength = watchedValues.title?.length || 0
  const descriptionLength = watchedValues.description?.length || 0

  useEffect(() => {
    if (settings?.seo) {
      Object.entries(settings.seo).forEach(([key, value]) => {
        setValue(key, value)
      })
    }
  }, [settings?.seo, setValue])

  // Debounced update to prevent infinite loops
  useEffect(() => {
    if (canEdit && watchedValues) {
      const timeoutId = setTimeout(() => {
        updateSettings({
          seo: watchedValues
        })
      }, 500) // 500ms debounce

      return () => clearTimeout(timeoutId)
    }
  }, [watchedValues, canEdit]) // Removed updateSettings from dependencies

  const robotsOptions = [
    { value: 'index,follow', label: 'Index, Follow (Default)' },
    { value: 'noindex,follow', label: 'No Index, Follow' },
    { value: 'index,nofollow', label: 'Index, No Follow' },
    { value: 'noindex,nofollow', label: 'No Index, No Follow' }
  ]

  const twitterCardOptions = [
    { value: 'summary', label: 'Summary' },
    { value: 'summary_large_image', label: 'Summary Large Image' },
    { value: 'app', label: 'App' },
    { value: 'player', label: 'Player' }
  ]

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Basic SEO</span>
          </h3>
          <p className="card-description">
            Essential SEO settings for search engines
          </p>
        </div>
        <div className="card-content space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Page Title *
            </label>
            <input
              {...register('title', { 
                required: 'Page title is required',
                maxLength: { value: 60, message: 'Title should be under 60 characters' }
              })}
              disabled={!canEdit}
              className="input"
              placeholder="Enter page title"
            />
            <div className="flex justify-between items-center mt-1">
              {errors.title && (
                <p className="text-sm text-red-600">{errors.title.message}</p>
              )}
              <p className={`text-xs ml-auto ${
                titleLength > 60 ? 'text-red-500' : titleLength > 50 ? 'text-yellow-500' : 'text-gray-500'
              }`}>
                {titleLength}/60 characters
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description *
            </label>
            <textarea
              {...register('description', { 
                required: 'Meta description is required',
                maxLength: { value: 160, message: 'Description should be under 160 characters' }
              })}
              disabled={!canEdit}
              rows={3}
              className="textarea"
              placeholder="Enter meta description"
            />
            <div className="flex justify-between items-center mt-1">
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description.message}</p>
              )}
              <p className={`text-xs ml-auto ${
                descriptionLength > 160 ? 'text-red-500' : descriptionLength > 140 ? 'text-yellow-500' : 'text-gray-500'
              }`}>
                {descriptionLength}/160 characters
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords
            </label>
            <input
              {...register('keywords')}
              disabled={!canEdit}
              className="input"
              placeholder="keyword1, keyword2, keyword3"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate keywords with commas. Focus on 3-5 relevant keywords.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Canonical URL
              </label>
              <input
                {...register('canonicalUrl', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL'
                  }
                })}
                disabled={!canEdit}
                type="url"
                className="input"
                placeholder="https://www.example.com"
              />
              {errors.canonicalUrl && (
                <p className="text-sm text-red-600 mt-1">{errors.canonicalUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Robots
              </label>
              <select
                {...register('robots')}
                disabled={!canEdit}
                className="input"
              >
                {robotsOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>Open Graph (Facebook)</span>
          </h3>
          <p className="card-description">
            How your content appears when shared on Facebook
          </p>
        </div>
        <div className="card-content space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OG Title
            </label>
            <input
              {...register('ogTitle')}
              disabled={!canEdit}
              className="input"
              placeholder="Title for social media sharing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OG Description
            </label>
            <textarea
              {...register('ogDescription')}
              disabled={!canEdit}
              rows={3}
              className="textarea"
              placeholder="Description for social media sharing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OG Image URL
            </label>
            <input
              {...register('ogImage', {
                pattern: {
                  value: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
                  message: 'Please enter a valid image URL'
                }
              })}
              disabled={!canEdit}
              type="url"
              className="input"
              placeholder="https://example.com/image.jpg"
            />
            {errors.ogImage && (
              <p className="text-sm text-red-600 mt-1">{errors.ogImage.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Recommended size: 1200x630 pixels
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Twitter Cards</h3>
          <p className="card-description">
            How your content appears when shared on Twitter
          </p>
        </div>
        <div className="card-content space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Twitter Card Type
            </label>
            <select
              {...register('twitterCard')}
              disabled={!canEdit}
              className="input"
            >
              {twitterCardOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Twitter Title
            </label>
            <input
              {...register('twitterTitle')}
              disabled={!canEdit}
              className="input"
              placeholder="Title for Twitter sharing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Twitter Description
            </label>
            <textarea
              {...register('twitterDescription')}
              disabled={!canEdit}
              rows={3}
              className="textarea"
              placeholder="Description for Twitter sharing"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Twitter Image URL
            </label>
            <input
              {...register('twitterImage', {
                pattern: {
                  value: /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i,
                  message: 'Please enter a valid image URL'
                }
              })}
              disabled={!canEdit}
              type="url"
              className="input"
              placeholder="https://example.com/image.jpg"
            />
            {errors.twitterImage && (
              <p className="text-sm text-red-600 mt-1">{errors.twitterImage.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>Search Preview</span>
          </h3>
          <p className="card-description">
            How your page might appear in search results
          </p>
        </div>
        <div className="card-content">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="text-blue-600 text-lg hover:underline cursor-pointer">
              {watchedValues.title || 'Your Page Title'}
            </div>
            <div className="text-green-700 text-sm">
              {watchedValues.canonicalUrl || 'https://www.yoursite.com'}
            </div>
            <div className="text-gray-600 text-sm mt-1">
              {watchedValues.description || 'Your meta description will appear here...'}
            </div>
          </div>
        </div>
      </div>

      {!canEdit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <p className="text-sm text-yellow-800">
              You don't have permission to edit SEO settings. Contact your administrator for access.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}