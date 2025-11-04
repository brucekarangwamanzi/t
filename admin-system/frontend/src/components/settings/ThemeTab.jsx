import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Palette, Eye, RotateCcw } from 'lucide-react'
// Simple color picker component to replace react-color
const SimpleColorPicker = ({ color, onChange }) => {
  const presetColors = [
    '#3b82f6', '#6b7280', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#ec4899'
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-lg">
      <div className="grid grid-cols-5 gap-2 mb-4">
        {presetColors.map((presetColor) => (
          <button
            key={presetColor}
            onClick={() => onChange(presetColor)}
            className="w-8 h-8 rounded border-2 border-gray-200 hover:border-gray-400"
            style={{ backgroundColor: presetColor }}
          />
        ))}
      </div>
      <input
        type="color"
        value={color || '#000000'}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 rounded border border-gray-300"
      />
    </div>
  )
}
import { useSettings } from '../../contexts/SettingsContext'
import { useAuth } from '../../contexts/AuthContext'
import { hasPermission } from '../../utils/auth'

const ColorPicker = ({ label, value, onChange, disabled }) => {
  const [showPicker, setShowPicker] = useState(false)

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="flex items-center space-x-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setShowPicker(!showPicker)}
          className="w-12 h-10 rounded-md border border-gray-300 shadow-sm relative overflow-hidden"
          style={{ backgroundColor: value }}
        >
          {!value && (
            <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
              <span className="text-xs text-gray-400">None</span>
            </div>
          )}
        </button>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="input flex-1"
          placeholder="#000000"
        />
      </div>
      {showPicker && !disabled && (
        <div className="absolute z-10 mt-2">
          <div
            className="fixed inset-0"
            onClick={() => setShowPicker(false)}
          />
          <SimpleColorPicker
            color={value || '#000000'}
            onChange={onChange}
          />
        </div>
      )}
    </div>
  )
}

export default function ThemeTab() {
  const { settings, updateSettings } = useSettings()
  const { user } = useAuth()
  const canEdit = hasPermission(user, 'manage_settings')

  const [theme, setTheme] = useState({
    primaryColor: '#3b82f6',
    secondaryColor: '#6b7280',
    accentColor: '#10b981',
    backgroundColor: '#ffffff',
    textColor: '#111827',
    mode: 'light'
  })

  useEffect(() => {
    if (settings?.theme) {
      setTheme(prevTheme => ({ ...prevTheme, ...settings.theme }))
    }
  }, [settings?.theme]) // Only depend on settings.theme, not the entire settings object

  const handleColorChange = (colorKey, value) => {
    if (!canEdit) return
    const newTheme = { ...theme, [colorKey]: value }
    setTheme(newTheme)
    
    // Debounce the update
    setTimeout(() => {
      updateSettings({ theme: newTheme })
    }, 300)
  }

  const handleModeChange = (mode) => {
    if (!canEdit) return
    const newTheme = { ...theme, mode }
    setTheme(newTheme)
    updateSettings({ theme: newTheme })
  }

  const resetToDefaults = () => {
    if (!canEdit) return
    const defaultTheme = {
      primaryColor: '#3b82f6',
      secondaryColor: '#6b7280',
      accentColor: '#10b981',
      backgroundColor: '#ffffff',
      textColor: '#111827',
      mode: 'light'
    }
    setTheme(defaultTheme)
    updateSettings({ theme: defaultTheme })
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>Color Scheme</span>
          </h3>
          <p className="card-description">
            Customize your website's color palette
          </p>
        </div>
        <div className="card-content space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ColorPicker
              label="Primary Color"
              value={theme.primaryColor}
              onChange={(value) => handleColorChange('primaryColor', value)}
              disabled={!canEdit}
            />
            <ColorPicker
              label="Secondary Color"
              value={theme.secondaryColor}
              onChange={(value) => handleColorChange('secondaryColor', value)}
              disabled={!canEdit}
            />
            <ColorPicker
              label="Accent Color"
              value={theme.accentColor}
              onChange={(value) => handleColorChange('accentColor', value)}
              disabled={!canEdit}
            />
            <ColorPicker
              label="Background Color"
              value={theme.backgroundColor}
              onChange={(value) => handleColorChange('backgroundColor', value)}
              disabled={!canEdit}
            />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div>
              <h4 className="text-sm font-medium text-gray-900">Theme Mode</h4>
              <p className="text-sm text-gray-500">Choose between light and dark themes</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleModeChange('light')}
                disabled={!canEdit}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  theme.mode === 'light'
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                } ${!canEdit ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Light
              </button>
              <button
                onClick={() => handleModeChange('dark')}
                disabled={!canEdit}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  theme.mode === 'dark'
                    ? 'bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                } ${!canEdit ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Dark
              </button>
            </div>
          </div>

          {canEdit && (
            <div className="flex justify-end pt-4 border-t border-gray-200">
              <button
                onClick={resetToDefaults}
                className="btn-outline flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset to Defaults</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>Preview</span>
          </h3>
          <p className="card-description">
            See how your theme colors will look
          </p>
        </div>
        <div className="card-content">
          <div 
            className="p-6 rounded-lg border"
            style={{ 
              backgroundColor: theme.backgroundColor,
              color: theme.textColor,
              borderColor: theme.secondaryColor + '40'
            }}
          >
            <h4 
              className="text-lg font-semibold mb-2"
              style={{ color: theme.primaryColor }}
            >
              Sample Heading
            </h4>
            <p className="mb-4" style={{ color: theme.textColor }}>
              This is how your text will appear with the selected colors.
            </p>
            <div className="flex space-x-3">
              <button
                className="px-4 py-2 rounded-md text-white font-medium"
                style={{ backgroundColor: theme.primaryColor }}
              >
                Primary Button
              </button>
              <button
                className="px-4 py-2 rounded-md text-white font-medium"
                style={{ backgroundColor: theme.accentColor }}
              >
                Accent Button
              </button>
            </div>
          </div>
        </div>
      </div>

      {!canEdit && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">
            You don't have permission to edit theme settings. Contact your administrator for access.
          </p>
        </div>
      )}
    </div>
  )
}