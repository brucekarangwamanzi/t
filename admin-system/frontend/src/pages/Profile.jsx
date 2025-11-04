import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { 
  User, 
  Mail, 
  Lock, 
  Camera, 
  Save,
  Eye,
  EyeOff,
  Shield
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { validatePassword } from '../utils/helpers'

const ProfileImageUpload = ({ currentImage, onImageChange, disabled }) => {
  const [preview, setPreview] = useState(currentImage)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
        onImageChange(file)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="flex items-center space-x-6">
      <div className="relative">
        <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100">
          {preview ? (
            <img
              src={preview}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <User className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
        {!disabled && (
          <label className="absolute bottom-0 right-0 h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700 transition-colors">
            <Camera className="h-4 w-4 text-white" />
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
      <div>
        <h3 className="text-lg font-medium text-gray-900">Profile Photo</h3>
        <p className="text-sm text-gray-500">
          {disabled 
            ? 'Profile photo cannot be changed'
            : 'Click the camera icon to upload a new photo'
          }
        </p>
      </div>
    </div>
  )
}

const PasswordStrengthIndicator = ({ password }) => {
  const validation = validatePassword(password)
  const { checks } = validation

  const requirements = [
    { key: 'minLength', label: 'At least 8 characters', met: checks.minLength },
    { key: 'hasUpper', label: 'One uppercase letter', met: checks.hasUpper },
    { key: 'hasLower', label: 'One lowercase letter', met: checks.hasLower },
    { key: 'hasNumber', label: 'One number', met: checks.hasNumber },
    { key: 'hasSpecial', label: 'One special character', met: checks.hasSpecial }
  ]

  const metCount = Object.values(checks).filter(Boolean).length
  const strength = metCount === 0 ? 0 : (metCount / requirements.length) * 100

  const getStrengthColor = () => {
    if (strength < 40) return 'bg-red-500'
    if (strength < 80) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStrengthText = () => {
    if (strength < 40) return 'Weak'
    if (strength < 80) return 'Medium'
    return 'Strong'
  }

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-600">Password strength</span>
        <span className={`text-xs font-medium ${
          strength < 40 ? 'text-red-600' : 
          strength < 80 ? 'text-yellow-600' : 'text-green-600'
        }`}>
          {getStrengthText()}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
          style={{ width: `${strength}%` }}
        />
      </div>
      {password && (
        <ul className="mt-2 space-y-1">
          {requirements.map((req) => (
            <li
              key={req.key}
              className={`text-xs flex items-center space-x-2 ${
                req.met ? 'text-green-600' : 'text-gray-500'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${
                req.met ? 'bg-green-500' : 'bg-gray-300'
              }`} />
              <span>{req.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Profile() {
  const [activeTab, setActiveTab] = useState('profile')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [profileImage, setProfileImage] = useState(null)

  const { user, updateProfile, changePassword } = useAuth()

  const profileForm = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || ''
    }
  })

  const passwordForm = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  const onProfileSubmit = async (data) => {
    const formData = { ...data }
    if (profileImage) {
      // In a real app, you'd upload the image first and get a URL
      formData.profileImage = '/uploads/profile/' + Date.now() + '.jpg'
    }
    
    const result = await updateProfile(formData)
    if (result.success) {
      profileForm.reset(result.user)
    }
  }

  const onPasswordSubmit = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      passwordForm.setError('confirmPassword', {
        message: 'Passwords do not match'
      })
      return
    }

    const result = await changePassword({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword
    })
    
    if (result.success) {
      passwordForm.reset()
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile Information', icon: User },
    { id: 'security', name: 'Security', icon: Lock }
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-600">
          Manage your account settings and preferences
        </p>
      </div>

      {/* User Info Card */}
      <div className="card">
        <div className="card-content">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt="Profile"
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="text-xl font-medium text-white">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-gray-600">{user?.email}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Shield className="h-4 w-4 text-primary-600" />
                <span className="text-sm text-primary-600 font-medium capitalize">
                  {user?.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  isActive
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Profile Information</h3>
              <p className="card-description">
                Update your personal information
              </p>
            </div>
            <div className="card-content space-y-6">
              <ProfileImageUpload
                currentImage={user?.profileImage}
                onImageChange={setProfileImage}
                disabled={false}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    {...profileForm.register('firstName', {
                      required: 'First name is required'
                    })}
                    className="input"
                    placeholder="Enter first name"
                  />
                  {profileForm.formState.errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">
                      {profileForm.formState.errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    {...profileForm.register('lastName', {
                      required: 'Last name is required'
                    })}
                    className="input"
                    placeholder="Enter last name"
                  />
                  {profileForm.formState.errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">
                      {profileForm.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...profileForm.register('email')}
                    type="email"
                    disabled
                    className="input pl-10 bg-gray-50"
                    placeholder="Email cannot be changed"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Contact your administrator to change your email address
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={profileForm.formState.isSubmitting}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Change Password</h3>
              <p className="card-description">
                Update your password to keep your account secure
              </p>
            </div>
            <div className="card-content space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...passwordForm.register('currentPassword', {
                      required: 'Current password is required'
                    })}
                    type={showCurrentPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.currentPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {passwordForm.formState.errors.currentPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...passwordForm.register('newPassword', {
                      required: 'New password is required',
                      validate: (value) => {
                        const validation = validatePassword(value)
                        return validation.isValid || 'Password does not meet requirements'
                      }
                    })}
                    type={showNewPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <PasswordStrengthIndicator password={passwordForm.watch('newPassword')} />
                {passwordForm.formState.errors.newPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    {...passwordForm.register('confirmPassword', {
                      required: 'Please confirm your new password'
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="input pl-10 pr-10"
                    placeholder="Confirm new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {passwordForm.formState.errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">
                    {passwordForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={passwordForm.formState.isSubmitting}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {passwordForm.formState.isSubmitting ? 'Updating...' : 'Update Password'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}