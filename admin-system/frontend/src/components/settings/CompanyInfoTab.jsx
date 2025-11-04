import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { Building, Mail, Phone, MapPin, Globe } from 'lucide-react'
import { useSettings } from '../../contexts/SettingsContext'
import { useAuth } from '../../contexts/AuthContext'
import { hasPermission } from '../../utils/auth'

export default function CompanyInfoTab() {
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
      name: '',
      tagline: '',
      description: '',
      email: '',
      phone: '',
      address: '',
      website: '',
      socialMedia: {
        facebook: '',
        twitter: '',
        instagram: '',
        linkedin: ''
      }
    }
  })

  // Watch form changes and update settings
  const watchedValues = watch()

  useEffect(() => {
    if (settings?.companyInfo) {
      Object.entries(settings.companyInfo).forEach(([key, value]) => {
        setValue(key, value)
      })
    }
  }, [settings?.companyInfo, setValue])

  // Debounced update to prevent infinite loops
  useEffect(() => {
    if (canEdit && watchedValues) {
      const timeoutId = setTimeout(() => {
        updateSettings({
          companyInfo: watchedValues
        })
      }, 500) // 500ms debounce

      return () => clearTimeout(timeoutId)
    }
  }, [watchedValues, canEdit]) // Removed updateSettings from dependencies to prevent loop

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Building className="h-5 w-5" />
            <span>Company Information</span>
          </h3>
          <p className="card-description">
            Basic information about your company
          </p>
        </div>
        <div className="card-content space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name *
              </label>
              <input
                {...register('name', { required: 'Company name is required' })}
                disabled={!canEdit}
                className="input"
                placeholder="Enter company name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tagline
              </label>
              <input
                {...register('tagline')}
                disabled={!canEdit}
                className="input"
                placeholder="Enter company tagline"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              {...register('description')}
              disabled={!canEdit}
              rows={4}
              className="textarea"
              placeholder="Enter company description"
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Mail className="h-5 w-5" />
            <span>Contact Information</span>
          </h3>
          <p className="card-description">
            How customers can reach you
          </p>
        </div>
        <div className="card-content space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('email', {
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Please enter a valid email address'
                    }
                  })}
                  disabled={!canEdit}
                  type="email"
                  className="input pl-10"
                  placeholder="contact@company.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  {...register('phone')}
                  disabled={!canEdit}
                  type="tel"
                  className="input pl-10"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <textarea
                {...register('address')}
                disabled={!canEdit}
                rows={3}
                className="textarea pl-10"
                placeholder="Enter company address"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                {...register('website', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL starting with http:// or https://'
                  }
                })}
                disabled={!canEdit}
                type="url"
                className="input pl-10"
                placeholder="https://www.company.com"
              />
            </div>
            {errors.website && (
              <p className="mt-1 text-sm text-red-600">{errors.website.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Social Media</h3>
          <p className="card-description">
            Links to your social media profiles
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facebook
              </label>
              <input
                {...register('socialMedia.facebook')}
                disabled={!canEdit}
                type="url"
                className="input"
                placeholder="https://facebook.com/yourpage"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Twitter
              </label>
              <input
                {...register('socialMedia.twitter')}
                disabled={!canEdit}
                type="url"
                className="input"
                placeholder="https://twitter.com/yourhandle"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instagram
              </label>
              <input
                {...register('socialMedia.instagram')}
                disabled={!canEdit}
                type="url"
                className="input"
                placeholder="https://instagram.com/yourhandle"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn
              </label>
              <input
                {...register('socialMedia.linkedin')}
                disabled={!canEdit}
                type="url"
                className="input"
                placeholder="https://linkedin.com/company/yourcompany"
              />
            </div>
          </div>
        </div>
      </div>

      {!canEdit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            You don't have permission to edit company information. Contact your administrator for access.
          </p>
        </div>
      )}
    </div>
  )
}