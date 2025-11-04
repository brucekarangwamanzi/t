import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { 
  Save, 
  Upload, 
  Trash2, 
  Image, 
  Video, 
  Palette, 
  Building, 
  Globe,
  History,
  Plus
} from 'lucide-react'
import { useSettings } from '../contexts/SettingsContext'
import { hasPermission } from '../utils/auth'
import { useAuth } from '../contexts/AuthContext'
import CompanyInfoTab from '../components/settings/CompanyInfoTab'
import HeroSectionTab from '../components/settings/HeroSectionTab'
import ThemeTab from '../components/settings/ThemeTab'
import SEOTab from '../components/settings/SEOTab'
import MediaTab from '../components/settings/MediaTab'
import BackupTab from '../components/settings/BackupTab'

const tabs = [
  { id: 'company', name: 'Company Info', icon: Building },
  { id: 'hero', name: 'Hero Section', icon: Image },
  { id: 'theme', name: 'Theme', icon: Palette },
  { id: 'seo', name: 'SEO', icon: Globe },
  { id: 'media', name: 'Media', icon: Video },
  { id: 'backup', name: 'Backup', icon: History },
]

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'company')
  const { user } = useAuth()
  const { 
    settings, 
    isLoading, 
    isDirty, 
    saveSettings, 
    isSaving 
  } = useSettings()

  const canManageSettings = hasPermission(user, 'manage_settings')
  const canManageMedia = hasPermission(user, 'manage_media')

  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && tabs.find(t => t.id === tab)) {
      setActiveTab(tab)
    }
  }, [searchParams])

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    setSearchParams({ tab: tabId })
  }

  const handleSave = () => {
    if (isDirty && canManageSettings) {
      saveSettings()
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="spinner h-8 w-8 mx-auto" />
          <p className="mt-4 text-sm text-gray-600">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative p-6 space-y-6 animate-fade-in">
      {/* Settings page background enhancement */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-0 w-64 h-64 bg-gradient-to-br from-indigo-400/8 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-gradient-to-bl from-purple-400/6 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-0 right-1/3 w-56 h-56 bg-gradient-to-tr from-blue-400/7 to-transparent rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>
      
      <div className="relative z-10">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in-down">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">Settings</h1>
          <p className="text-lg text-gray-600 mt-2">
            Manage your website settings and configuration
          </p>
        </div>
        
        {canManageSettings && (
          <button
            onClick={handleSave}
            disabled={!isDirty || isSaving}
            className="btn-primary flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            // Hide media and backup tabs if user doesn't have permission
            if (tab.id === 'media' && !canManageMedia) return null
            if (tab.id === 'backup' && !canManageSettings) return null
            
            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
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
      <div className="mt-6">
        {activeTab === 'company' && <CompanyInfoTab />}
        {activeTab === 'hero' && <HeroSectionTab />}
        {activeTab === 'theme' && <ThemeTab />}
        {activeTab === 'seo' && <SEOTab />}
        {activeTab === 'media' && canManageMedia && <MediaTab />}
        {activeTab === 'backup' && canManageSettings && <BackupTab />}
      </div>

      {/* Unsaved Changes Warning */}
      {isDirty && (
        <div className="fixed bottom-4 right-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-lg">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="h-2 w-2 bg-yellow-400 rounded-full animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-medium text-yellow-800">
                You have unsaved changes
              </p>
              <p className="text-xs text-yellow-600">
                Don't forget to save your changes before leaving
              </p>
            </div>
            {canManageSettings && (
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-sm bg-yellow-600 text-white hover:bg-yellow-700"
              >
                Save Now
              </button>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  )
}